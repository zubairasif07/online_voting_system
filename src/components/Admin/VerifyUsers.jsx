import React, { useState, useEffect, useRef } from 'react';
import { adminAPI } from '../../services/api';
import '../../styles/AdminComponents.css';

const VerifyUsers = () => {
    const [users, setUsers] = useState([]);
    const [filter, setFilter] = useState('pending');
    const [searchTerm, setSearchTerm] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        fetchUsers();
    }, []);

    // open EventSource for live user verification updates
    useEffect(() => {
        const token = localStorage.getItem('token');
        if (!token) return;

        let es = null;
        let reconnectAttempts = 0;
        let pollingId = null;

        const startPolling = () => {
            if (pollingId) return;
            pollingId = setInterval(() => {
                fetchUsers();
            }, 3000);
        };

        const stopPolling = () => {
            if (pollingId) {
                clearInterval(pollingId);
                pollingId = null;
            }
        };

        const connect = (lastId = 0) => {
            const url = `http://localhost:8000/api/stream/users?token=${encodeURIComponent(token)}&last_id=${lastId}`;
            try {
                es = new EventSource(url);
            } catch (err) {
                // EventSource constructor failed (maybe blocked); fallback to polling
                console.error('EventSource constructor failed', err);
                startPolling();
                return;
            }

            es.onopen = () => {
                console.info('SSE connected for user verification');
                reconnectAttempts = 0;
                stopPolling();
            };

            es.onmessage = (e) => {
                if (!e.data) return;
                try {
                    const ev = JSON.parse(e.data);
                    if (ev && ev.user_id) {
                        setUsers(prev => {
                            const idx = prev.findIndex(u => u.id === ev.user_id);
                            if (idx !== -1) {
                                const updated = [...prev];
                                const payload = ev.payload ? JSON.parse(ev.payload) : null;
                                if (payload) {
                                    updated[idx] = { ...updated[idx], ...payload };
                                } else {
                                    updated[idx].is_verified = ev.action === 'approve';
                                }
                                return updated;
                            }
                            fetchUsers();
                            return prev;
                        });
                    }
                } catch (err) {
                    console.error('Failed to parse SSE event', err, e.data);
                }
            };

            es.onerror = (err) => {
                console.warn('SSE error, will attempt reconnect', err);
                try { es.close(); } catch (e) {}
                es = null;
                // attempt reconnect with backoff
                reconnectAttempts += 1;
                if (reconnectAttempts <= 5) {
                    setTimeout(() => connect(lastId), 1000 * reconnectAttempts);
                } else {
                    console.warn('SSE failed repeatedly; switching to polling fallback');
                    startPolling();
                }
            };
        };

        connect(0);

        return () => {
            try { if (es) es.close(); } catch (e) {}
            stopPolling();
        };
    }, []);

    const fetchUsers = async () => {
        setLoading(true);
        try {
            const response = await adminAPI.getUsers();
            setUsers(response.data.users || []);
            setError('');
        } catch (err) {
            setError('Failed to fetch users');
            console.error(err);
        }
        setLoading(false);
    };

    const handleVerify = async (userId) => {
        const user = users.find(u => u.id === userId);
        if (window.confirm(`Verify ${user.fullname} (${user.role})?`)) {
            try {
                await adminAPI.verifyUser(userId, 'approve');
                fetchUsers();
                alert('User verified successfully!');
            } catch (err) {
                setError('Failed to verify user');
                console.error(err);
            }
        }
    };

    const handleReject = async (userId) => {
        const user = users.find(u => u.id === userId);
        if (window.confirm(`Reject ${user.fullname}?`)) {
            try {
                await adminAPI.verifyUser(userId, 'reject');
                fetchUsers();
                alert('User rejected successfully!');
            } catch (err) {
                setError('Failed to reject user');
                console.error(err);
            }
        }
    };

    const filteredUsers = users.filter(user => {
        const status = user.is_verified ? 'verified' : 'pending';
        if (filter !== 'all' && status !== filter) return false;
        const name = user.full_name || user.name || user.fullName || '';
        if (searchTerm && !name.toLowerCase().includes(searchTerm.toLowerCase())) return false;
        return true;
    });

    return (
        <div className="verify-users">
            <div className="section-header">
                <h2>User Verification</h2>
                <div className="controls">
                    <div className="search-box">
                        <input 
                            type="text"
                            placeholder="Search by name..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                        <span className="search-icon">🔍</span>
                    </div>
                    <select 
                        value={filter}
                        onChange={(e) => setFilter(e.target.value)}
                        className="filter-select"
                    >
                        <option value="pending">Pending Verification</option>
                        <option value="verified">Verified</option>
                        <option value="all">All Users</option>
                    </select>
                </div>
            </div>

            <div className="users-table-container">
                <table className="users-table">
                    <thead>
                        <tr>
                            <th>CNIC</th>
                            <th>Full Name</th>
                            <th>Email</th>
                            <th>Role</th>
                            <th>Status</th>
                            <th>Registration Date</th>
                            <th>Verified By</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredUsers.map(user => {
                            const name = user.full_name || user.name || user.fullName || '';
                            const status = user.is_verified ? 'verified' : 'pending';
                            return (
                                <tr key={user.id}>
                                    <td>{user.cnic}</td>
                                    <td>
                                        <strong>{name}</strong>
                                    </td>
                                    <td>{user.email}</td>
                                    <td>
                                        <span className={`role-badge ${user.role}`}>
                                            {user.role}
                                        </span>
                                    </td>
                                    <td>
                                        <span className={`status-badge ${status}`}>
                                            {status}
                                        </span>
                                    </td>
                                    <td>{user.created_at ? new Date(user.created_at).toLocaleString() : (user.registrationDate || '-')}</td>
                                    <td>{user.verified_by || user.verifiedBy || '-'}</td>
                                    <td>
                                        <div className="action-buttons">
                                            {status === 'pending' && (
                                                <>
                                                    <button 
                                                        className="btn-action btn-verify"
                                                        onClick={() => handleVerify(user.id)}
                                                    >
                                                        ✅ Verify
                                                    </button>
                                                    <button 
                                                        className="btn-action btn-reject"
                                                        onClick={() => handleReject(user.id)}
                                                    >
                                                        ❌ Reject
                                                    </button>
                                                </>
                                            )}
                                            {status === 'verified' && (
                                                <button 
                                                    className="btn-action btn-view"
                                                    onClick={() => console.log('View user:', user.id)}
                                                >
                                                    👁️ View
                                                </button>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>

            <div className="verification-stats">
                <div className="stat-item">
                    <h3>Total Pending</h3>
                    <span className="stat-number">
                        {users.filter(u => !u.is_verified).length}
                    </span>
                </div>
                <div className="stat-item">
                    <h3>Total Verified</h3>
                    <span className="stat-number">
                        {users.filter(u => u.is_verified).length}
                    </span>
                </div>
                <div className="stat-item">
                    <h3>Verification Rate</h3>
                    <span className="stat-number">
                        {users.length > 0 ? 
                            Math.round((users.filter(u => u.is_verified).length / users.length) * 100) : 0
                        }%
                    </span>
                </div>
            </div>
        </div>
    );
};

export default VerifyUsers;