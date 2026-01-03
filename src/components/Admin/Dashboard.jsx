import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import ManageElections from './ManageElections';
import UserList from './UserList';
import CreateElection from './CreateElection';
import { adminAPI } from '../../services/api';
import '../../styles/AdminDashboard.css';

const AdminDashboard = () => {
    const [activeTab, setActiveTab] = useState('overview');
    const [stats, setStats] = useState({
        total_users: 0,
        total_elections: 0,
        total_votes: 0,
        active_elections: 0
    });
    const [loading, setLoading] = useState(false);
    const [recentActivities, setRecentActivities] = useState([]);

    useEffect(() => {
        fetchDashboardStats();
        // start live polling for votes every 2s
        const liveInterval = setInterval(fetchLiveVotes, 2000);
        return () => clearInterval(liveInterval);
    }, []);

    const fetchLiveVotes = async () => {
        try {
            const resp = await adminAPI.streamVotes();
            if (resp.data && resp.data.elections) {
                const totalVotes = resp.data.elections.reduce((sum, e) => sum + (e.total_votes || 0), 0);
                setStats(prev => ({ ...prev, total_votes: totalVotes }));
            }
        } catch (err) {
            // non-fatal
        }
    };

    const fetchDashboardStats = async () => {
        setLoading(true);
        try {
            const response = await adminAPI.getDashboardStats();
            setStats(response.data.stats || {});
            // fetch recent users and elections to populate activity feed
            try {
                const usersResp = await adminAPI.getUsers();
                const electionsResp = await adminAPI.getElections();
                const users = usersResp.data.users || [];
                const elections = electionsResp.data.elections || [];
                const activities = [];

                // recent registrations (most recent first)
                users.slice(0,5).forEach(u => {
                    const name = u.full_name || u.name || u.fullName || 'User';
                    activities.push({ type: 'registration', text: `New registration — ${name}`, time: u.created_at });
                });

                // recent elections
                elections.slice(0,5).forEach(e => {
                    activities.push({ type: 'election', text: `Election created — ${e.title}`, time: e.created_at || e.createdAt });
                });

                // recent verifications
                users.filter(u => u.is_verified).slice(0,5).forEach(u => {
                    const name = u.full_name || u.name || u.fullName || 'User';
                    activities.push({ type: 'verification', text: `User verified — ${name}`, time: u.updated_at });
                });

                setRecentActivities(activities.slice(0,10));
            } catch (innerErr) {
                console.warn('Failed to fetch recent activity:', innerErr);
            }
        } catch (err) {
            console.error('Failed to fetch dashboard stats:', err);
        }
        setLoading(false);
    };



    return (
        <div className="admin-dashboard">
            <div className="dashboard-header">
                <div className="header-left">
                    <h1>Admin Dashboard</h1>
                    <p className="welcome-text">Welcome, Administrator</p>
                </div>
                
            </div>

            {/* Stats Overview */}
            <div className="stats-grid">
                <div className="stat-card">
                    <div className="stat-icon">🗳️</div>
                    <div className="stat-info">
                        <h3>{stats.total_elections}</h3>
                        <p>Total Elections</p>
                    </div>
                </div>
                <div className="stat-card">
                    <div className="stat-icon">⚡</div>
                    <div className="stat-info">
                        <h3>{stats.active_elections}</h3>
                        <p>Active Elections</p>
                    </div>
                </div>
                <div className="stat-card">
                    <div className="stat-icon">�</div>
                    <div className="stat-info">
                        <h3>{stats.total_users}</h3>
                        <p>Total Users</p>
                    </div>
                </div>
            </div>

            {/* Admin Navigation Tabs */}
            <div className="admin-tabs">
                <button 
                    className={`tab-btn ${activeTab === 'overview' ? 'active' : ''}`}
                    onClick={() => setActiveTab('overview')}
                >
                    📊 Overview
                </button>
                <button 
                    className={`tab-btn ${activeTab === 'elections' ? 'active' : ''}`}
                    onClick={() => setActiveTab('elections')}
                >
                    �️ Manage Elections
                </button>
                <button 
                    className={`tab-btn ${activeTab === 'create' ? 'active' : ''}`}
                    onClick={() => setActiveTab('create')}
                >
                    ➕ Create Election
                </button>
                <button 
                    className={`tab-btn ${activeTab === 'users' ? 'active' : ''}`}
                    onClick={() => setActiveTab('users')}
                >
                    👥 Users
                </button>
                <button 
                    className={`tab-btn ${activeTab === 'reports' ? 'active' : ''}`}
                    onClick={() => setActiveTab('reports')}
                >
                    📈 Reports
                </button>
            </div>

            {/* Tab Content */}
            <div className="tab-content">
                {activeTab === 'overview' && (
                    <div className="overview-section">
                        <h2>Dashboard Overview</h2>
                        <div className="recent-activity">
                            <h3>Recent Activity</h3>
                            <div className="activity-list">
                                {recentActivities.length > 0 ? (
                                    recentActivities.map((item, idx) => (
                                        <div key={idx} className="activity-item">
                                            <span className="activity-icon">{item.type === 'registration' ? '🔄' : item.type === 'election' ? '📝' : '✅'}</span>
                                            <div className="activity-details">
                                                <p>{item.text}</p>
                                                <span className="activity-time">{item.time ? new Date(item.time).toLocaleString() : ''}</span>
                                            </div>
                                        </div>
                                    ))
                                ) : (
                                    <div className="activity-item">
                                        <div className="activity-details">
                                            <p>No recent activity</p>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                )}

                {activeTab === 'elections' && <ManageElections onChange={fetchDashboardStats} />}
                {activeTab === 'create' && <CreateElection onElectionCreated={fetchDashboardStats} />}
                {activeTab === 'users' && <UserList />}
                
                {activeTab === 'reports' && (
                    <div className="reports-section">
                        <h2>Election Reports</h2>
                        <div className="reports-grid">
                            <div className="report-card">
                                <h3>Voter Participation</h3>
                                <div className="report-chart">
                                    {/* Use stats to compute participation */}
                                    {stats.total_users ? (
                                        <div className="chart-bar" style={{height: `${Math.min(100, Math.round((stats.total_votes / stats.total_users) * 100))}%`}}>
                                            <span>{stats.total_users ? `${Math.round((stats.total_votes / stats.total_users) * 100)}%` : '0%'}</span>
                                        </div>
                                    ) : (
                                        <div className="chart-bar" style={{height: '0%'}}><span>0%</span></div>
                                    )}
                                </div>
                                <p>Average votes per user</p>
                            </div>
                            <div className="report-card">
                                <h3>Active Elections</h3>
                                <div className="report-stats">
                                    <span className="stat-number">{stats.active_elections || 0}</span>
                                </div>
                                <p>Currently running</p>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default AdminDashboard;