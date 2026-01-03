import React, { useState, useEffect } from 'react';
import { commissionAPI } from '../../services/api';
import VerifyCandidates from './VerifyCandidates';
import ManageResults from './ManageResults';
import TakeoverElections from './TakeoverElections';
import '../../styles/CommissionDashboard.css';

const CommissionDashboard = () => {
    const [activeTab, setActiveTab] = useState('overview');
    const [commissionStats, setCommissionStats] = useState({
        totalElections: 0,
        activeElections: 0,
        pendingCandidateVerifications: 0,
        resultsPublished: 0
    });
    const [recentActions, setRecentActions] = useState([]);
    const [auditLogs, setAuditLogs] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchDashboardData();
        // Refresh every 30 seconds
        const interval = setInterval(fetchDashboardData, 30000);
        // also poll live votes every 2s for near-real-time overview
        const live = setInterval(async () => {
            try {
                const resp = await commissionAPI.streamVotes();
                if (resp.data && resp.data.elections) {
                    const totalVotes = resp.data.elections.reduce((s, e) => s + (e.total_votes || 0), 0);
                    setCommissionStats(prev => ({ ...prev, totalVotes }));
                }
            } catch (err) {}
        }, 2000);
        return () => { clearInterval(interval); clearInterval(live); };
    }, []);

    const fetchDashboardData = async () => {
        try {
            setLoading(true);
            const response = await commissionAPI.getDashboard();
            
            if (response.data) {
                const data = response.data;
                const elections = data.elections || [];

                // Calculate stats
                const totalElections = elections.length;
                const activeElections = elections.filter(e => e.status === 'started').length;
                
                // Count pending candidate verifications
                let pendingVerifications = 0;
                elections.forEach(election => {
                    if (election.candidates) {
                        pendingVerifications += election.candidates.filter(c => !c.is_verified).length;
                    }
                });

                // Count published results
                const resultsPublished = elections.filter(e => e.status === 'completed').length;

                setCommissionStats({
                    totalElections,
                    activeElections,
                    pendingCandidateVerifications: pendingVerifications,
                    resultsPublished
                });

                // Generate recent actions from elections
                const actions = [];
                elections.forEach(election => {
                    // Add election status
                    actions.push({
                        id: `election-${election.id}`,
                        icon: election.status === 'started' ? '🔴' : '✅',
                        action: `Election: ${election.title}`,
                        details: `Status: ${election.status}`,
                        time: new Date(election.created_at).toLocaleString()
                    });

                    // Add pending candidate info
                    if (election.candidates) {
                        const pending = election.candidates.filter(c => !c.is_verified);
                        if (pending.length > 0) {
                            actions.push({
                                id: `pending-${election.id}`,
                                icon: '👤',
                                action: `Pending Verification`,
                                details: `${pending.length} candidate(s) in ${election.title}`,
                                time: new Date(pending[0].created_at).toLocaleString()
                            });
                        }
                    }
                });

                setRecentActions(actions.slice(0, 5));

                // Generate audit logs
                const logs = [];
                elections.forEach((election, idx) => {
                    logs.push({
                        id: `log-${idx}`,
                        timestamp: new Date(election.created_at).toLocaleString(),
                        user: 'Admin',
                        action: 'ELECTION_CREATED',
                        details: `Created election: ${election.title}`,
                        ip: '192.168.1.x'
                    });

                    if (election.candidates) {
                        election.candidates.slice(0, 2).forEach(candidate => {
                            logs.push({
                                id: `log-candidate-${candidate.id}`,
                                timestamp: new Date(candidate.created_at).toLocaleString(),
                                user: 'Admin',
                                action: candidate.is_verified ? 'CANDIDATE_VERIFIED' : 'CANDIDATE_PENDING',
                                details: `${candidate.name} for ${election.title}`,
                                ip: '192.168.1.x'
                            });
                        });
                    }
                });

                setAuditLogs(logs.slice(0, 10));
            }
        } catch (err) {
            console.error('Error fetching dashboard data:', err);
        } finally {
            setLoading(false);
        }
    };

    const refreshData = () => {
        fetchDashboardData();
    };

    return (
        <div className="commission-dashboard">
            <div className="dashboard-header">
                <div className="header-left">
                    <h1>🏛️ Election Commission Dashboard</h1>
                    <p className="welcome-text">Welcome, Election Commissioner</p>
                    <div className="commission-badge">
                        ⚖️ Supreme Authority
                    </div>
                </div>
                
            </div>

            {/* Commission Stats */}
            <div className="commission-stats-grid">
                <div className="stat-card commission-stat">
                    <div className="stat-icon">🏛️</div>
                    <div className="stat-info">
                        <h3>{commissionStats.totalElections}</h3>
                        <p>Total Elections</p>
                    </div>
                </div>
                <div className="stat-card commission-stat">
                    <div className="stat-icon">🔴</div>
                    <div className="stat-info">
                        <h3>{commissionStats.activeElections}</h3>
                        <p>Active Elections</p>
                    </div>
                </div>
                <div className="stat-card commission-stat">
                    <div className="stat-icon">👤</div>
                    <div className="stat-info">
                        <h3>{commissionStats.pendingCandidateVerifications}</h3>
                        <p>Pending Verifications</p>
                    </div>
                </div>
                <div className="stat-card commission-stat">
                    <div className="stat-icon">📢</div>
                    <div className="stat-info">
                        <h3>{commissionStats.resultsPublished}</h3>
                        <p>Results Published</p>
                    </div>
                </div>
            </div>

            {/* Commission Navigation */}
            <div className="commission-tabs">
                <button 
                    className={`tab-btn ${activeTab === 'overview' ? 'active' : ''}`}
                    onClick={() => setActiveTab('overview')}
                >
                    🏛️ Overview
                </button>
                <button 
                    className={`tab-btn ${activeTab === 'verify' ? 'active' : ''}`}
                    onClick={() => setActiveTab('verify')}
                >
                    ✅ Verify Candidates
                </button>
                <button 
                    className={`tab-btn ${activeTab === 'results' ? 'active' : ''}`}
                    onClick={() => setActiveTab('results')}
                >
                    📊 Manage Results
                </button>
                <button 
                    className={`tab-btn ${activeTab === 'takeover' ? 'active' : ''}`}
                    onClick={() => setActiveTab('takeover')}
                >
                    🎯 Takeover Elections
                </button>
                <button 
                    className={`tab-btn ${activeTab === 'audit' ? 'active' : ''}`}
                    onClick={() => setActiveTab('audit')}
                >
                    📋 Audit Logs
                </button>
            </div>

            {/* Tab Content */}
            <div className="tab-content">
                {activeTab === 'overview' && (
                    <div className="commission-overview">
                        <h2>Commission Overview</h2>
                        <div className="authority-info">
                            <div className="authority-card">
                                <h3>⚖️ Commission Authority</h3>
                                <ul className="authority-list">
                                    <li>✓ Final verification of all candidates</li>
                                    <li>✓ Authority to publish election results</li>
                                    <li>✓ Power to take over any election process</li>
                                    <li>✓ Audit all election activities</li>
                                    <li>✓ Oversee admin activities</li>
                                    <li>✓ Ensure election integrity and transparency</li>
                                </ul>
                            </div>
                            <div className="recent-actions">
                                <div className="actions-header">
                                    <h3>Recent Commission Actions</h3>
                                    <button onClick={refreshData} className="btn-refresh">🔄 Refresh</button>
                                </div>
                                {loading ? (
                                    <p>Loading actions...</p>
                                ) : (
                                    <div className="actions-list">
                                        {recentActions.length > 0 ? (
                                            recentActions.map(action => (
                                                <div key={action.id} className="action-item">
                                                    <span className="action-icon">{action.icon}</span>
                                                    <div className="action-details">
                                                        <p><strong>{action.action}</strong></p>
                                                        <p className="action-desc">{action.details}</p>
                                                        <span className="action-time">{action.time}</span>
                                                    </div>
                                                </div>
                                            ))
                                        ) : (
                                            <p>No recent actions</p>
                                        )}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                )}

                {activeTab === 'verify' && <VerifyCandidates onRefresh={refreshData} />}
                {activeTab === 'results' && <ManageResults onRefresh={refreshData} />}
                {activeTab === 'takeover' && <TakeoverElections onRefresh={refreshData} />}
                
                {activeTab === 'audit' && (
                    <div className="audit-logs">
                        <h2>Election Audit Logs</h2>
                        <div className="audit-filters">
                            <select className="filter-select">
                                <option value="all">All Activities</option>
                                <option value="voting">Voting Activities</option>
                                <option value="admin">Admin Activities</option>
                                <option value="verification">Verification Activities</option>
                            </select>
                            <button onClick={refreshData} className="btn-refresh">🔄 Refresh Logs</button>
                        </div>
                        <div className="audit-table">
                            {loading ? (
                                <p>Loading audit logs...</p>
                            ) : auditLogs.length > 0 ? (
                                <table>
                                    <thead>
                                        <tr>
                                            <th>Timestamp</th>
                                            <th>User</th>
                                            <th>Action</th>
                                            <th>Details</th>
                                            <th>IP Address</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {auditLogs.map(log => (
                                            <tr key={log.id}>
                                                <td>{log.timestamp}</td>
                                                <td>{log.user}</td>
                                                <td><span className="audit-action">{log.action}</span></td>
                                                <td>{log.details}</td>
                                                <td>{log.ip}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            ) : (
                                <p>No audit logs found</p>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default CommissionDashboard;