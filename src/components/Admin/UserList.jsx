import React, { useState, useEffect } from 'react';
import { adminAPI } from '../../services/api';
import '../../styles/AdminComponents.css';

const UserList = () => {
    const [users, setUsers] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [roleFilter, setRoleFilter] = useState('all');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        fetchUsers();
        // Refresh users every 5 seconds
        const interval = setInterval(fetchUsers, 5000);
        return () => clearInterval(interval);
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

    const filteredUsers = users.filter(user => {
        const name = user.full_name || user.name || user.fullName || '';
        const role = user.role || '';
        
        if (searchTerm && !name.toLowerCase().includes(searchTerm.toLowerCase())) {
            return false;
        }
        
        if (roleFilter !== 'all' && role !== roleFilter) {
            return false;
        }
        
        return true;
    });

    return (
        <div className="user-list">
            <div className="section-header">
                <h2>Users List</h2>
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
                        value={roleFilter}
                        onChange={(e) => setRoleFilter(e.target.value)}
                        className="filter-select"
                    >
                        <option value="all">All Roles</option>
                        <option value="voter">Voters</option>
                        <option value="admin">Admins</option>
                        <option value="election_commission">Commission</option>
                    </select>
                    <button className="btn-refresh" onClick={fetchUsers}>
                        🔄 Refresh
                    </button>
                </div>
            </div>

            {error && <div className="error-message">{error}</div>}
            {loading && <div className="loading">Loading users...</div>}

            <div className="users-table-container">
                <table className="users-table">
                    <thead>
                        <tr>
                            <th>CNIC</th>
                            <th>Full Name</th>
                            <th>Email</th>
                            <th>Role</th>
                            <th>Registration Date</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredUsers.length > 0 ? (
                            filteredUsers.map(user => {
                                const name = user.full_name || user.name || user.fullName || '';
                                const roleDisplay = user.role === 'election_commission' ? 'Commission' : user.role;
                                return (
                                    <tr key={user.id}>
                                        <td>{user.cnic}</td>
                                        <td>{name}</td>
                                        <td>{user.email}</td>
                                        <td><span className={`role-badge role-${user.role}`}>{roleDisplay}</span></td>
                                        <td>{user.created_at ? new Date(user.created_at).toLocaleDateString() : 'N/A'}</td>
                                    </tr>
                                );
                            })
                        ) : (
                            <tr>
                                <td colSpan="6" className="empty-message">No users found</td>
                            </tr>
                        )}5
                    </tbody>
                </table>
            </div>

            <div className="users-stats">
                <p>Showing {filteredUsers.length} of {users.length} users</p>
            </div>
        </div>
    );
};

export default UserList;
