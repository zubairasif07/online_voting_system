import React, { useState, useEffect } from 'react';
import { commissionAPI } from '../../services/api';
import '../../styles/CommissionComponents.css';

const TakeoverElections = ({ onRefresh }) => {
    const [elections, setElections] = useState([]);
    const [takeoverHistory, setTakeoverHistory] = useState([]);
    const [selectedElection, setSelectedElection] = useState(null);
    const [takeoverReason, setTakeoverReason] = useState('');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [takingOver, setTakingOver] = useState(false);

    useEffect(() => {
        fetchElections();
    }, []);

    const fetchElections = async () => {
        try {
            setLoading(true);
            const response = await commissionAPI.getDashboard();
            
            if (response.data && response.data.elections) {
                setElections(response.data.elections);
                
                // Initialize takeover history - in real scenario, fetch from backend
                // For now, we'll track what was taken over this session
                setTakeoverHistory([]);
            }
            setError(null);
        } catch (err) {
            console.error('Error fetching elections:', err);
            setError('Failed to load elections');
        } finally {
            setLoading(false);
        }
    };

    const handleTakeover = async (electionId) => {
        const election = elections.find(e => e.id === electionId);
        if (!takeoverReason.trim()) {
            alert('Please provide a reason for takeover');
            return;
        }

        if (window.confirm(`Take over control of "${election.title}"? This action cannot be undone.`)) {
            try {
                setTakingOver(true);
                await commissionAPI.takeoverElection(electionId, takeoverReason);
                
                // Update election status locally
                setElections(elections.map(e => 
                    e.id === electionId ? {
                        ...e,
                        takeover_status: 'under_commission_control',
                        taken_over_at: new Date().toISOString()
                    } : e
                ));

                // Add to history
                const newHistoryItem = {
                    id: Date.now(),
                    electionId,
                    electionTitle: election.title,
                    takeoverDate: new Date().toISOString(),
                    takeoverBy: 'Commission',
                    reason: takeoverReason,
                    status: 'active'
                };
                setTakeoverHistory([newHistoryItem, ...takeoverHistory]);

                // Reset form
                setSelectedElection(null);
                setTakeoverReason('');
                
                if (onRefresh) onRefresh();
                alert('Election taken over successfully! Commission now has full control.');
            } catch (err) {
                console.error('Error taking over election:', err);
                alert('Failed to take over election');
            } finally {
                setTakingOver(false);
            }
        }
    };

    const activeElections = elections.filter(e => e.status === 'started' && e.takeover_status !== 'under_commission_control');
    const takenOverElections = elections.filter(e => e.takeover_status === 'under_commission_control');

    return (
        <div className="takeover-elections">
            <div className="section-header">
                <h2>Takeover Election Control</h2>
                <p className="section-subtitle">
                    ⚖️ Commission Authority: Take control of any election process for oversight
                </p>
            </div>

            <div className="takeover-container">
                {/* Available Elections */}
                <div className="available-elections">
                    <h3>Active Elections Available for Takeover ({activeElections.length})</h3>
                    <div className="elections-grid">
                        {loading ? (
                            <p>Loading elections...</p>
                        ) : error ? (
                            <p className="error">{error}</p>
                        ) : activeElections.length > 0 ? (
                            activeElections.map(election => (
                                <div key={election.id} className="election-card takeover-card">
                                    <div className="card-header">
                                        <h4>{election.title}</h4>
                                        <span className="admin-badge">👤 Admin</span>
                                    </div>
                                    <div className="card-details">
                                        <div className="detail-item">
                                            <strong>Status:</strong>
                                            <span className={`status ${election.status}`}>
                                                {election.status}
                                            </span>
                                        </div>
                                        <div className="detail-item">
                                            <strong>Candidates:</strong>
                                            <span>{election.candidates?.length || 0}</span>
                                        </div>
                                        <div className="detail-item">
                                            <strong>Votes:</strong>
                                            <span>{election.candidates?.reduce((sum, c) => sum + (c.vote_count || 0), 0) || 0}</span>
                                        </div>
                                    </div>
                                    <button
                                        className="btn btn-takeover"
                                        onClick={() => setSelectedElection(election)}
                                    >
                                        🎯 Take Control
                                    </button>
                                </div>
                            ))
                        ) : (
                            <div className="empty-state">
                                <span className="empty-icon">✅</span>
                                <h4>No Elections Available for Takeover</h4>
                                <p>All elections are properly managed or already under commission control</p>
                            </div>
                        )}
                    </div>
                </div>

                {/* Takeover Form */}
                {selectedElection && (
                    <div className="takeover-form">
                        <div className="form-header">
                            <h3>Takeover: {selectedElection.title}</h3>
                            <button 
                                className="btn-close"
                                onClick={() => {
                                    setSelectedElection(null);
                                    setTakeoverReason('');
                                }}
                            >
                                ×
                            </button>
                        </div>
                        <div className="form-body">
                            <div className="warning-box">
                                <strong>⚠️ Commission Authority Activation</strong>
                                <p>
                                    By taking over this election, you will gain full control over:
                                </p>
                                <ul>
                                    <li>✅ All election settings and configurations</li>
                                    <li>✅ Candidate verification and approval</li>
                                    <li>✅ Voter management and verification</li>
                                    <li>✅ Results calculation and publication</li>
                                    <li>✅ All administrative functions</li>
                                </ul>
                            </div>

                            <div className="form-group">
                                <label>Takeover Reason *</label>
                                <textarea
                                    value={takeoverReason}
                                    onChange={(e) => setTakeoverReason(e.target.value)}
                                    placeholder="Provide detailed reason for taking over this election..."
                                    rows="4"
                                    required
                                />
                                <small>This reason will be recorded in audit logs and notified to the admin</small>
                            </div>

                            <div className="form-actions">
                                <button
                                    className="btn btn-secondary"
                                    onClick={() => {
                                        setSelectedElection(null);
                                        setTakeoverReason('');
                                    }}
                                >
                                    Cancel
                                </button>
                                <button
                                    className="btn btn-takeover"
                                    onClick={() => handleTakeover(selectedElection.id)}
                                    disabled={!takeoverReason.trim() || takingOver}
                                >
                                    {takingOver ? 'Taking Over...' : '⚖️ Confirm Takeover'}
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {/* Taken Over Elections */}
                <div className="taken-over-section">
                    <h3>Under Commission Control ({takenOverElections.length})</h3>
                    <div className="control-list">
                        {takenOverElections.length > 0 ? (
                            takenOverElections.map(election => (
                                <div key={election.id} className="control-item">
                                    <div className="control-info">
                                        <h4>{election.title}</h4>
                                        <div className="control-meta">
                                            <span className="takeover-date">
                                                Status: {election.status}
                                            </span>
                                            <span className="takeover-reason">
                                                Under Commission Control
                                            </span>
                                        </div>
                                    </div>
                                    <div className="control-actions">
                                        <button
                                            className="btn btn-secondary"
                                            onClick={() => console.log('Manage election:', election.id)}
                                        >
                                            ⚙️ Manage
                                        </button>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <div className="empty-state">
                                <span className="empty-icon">⚖️</span>
                                <p>No elections currently under commission control</p>
                            </div>
                        )}
                    </div>
                </div>

                {/* Takeover History */}
                {takeoverHistory.length > 0 && (
                    <div className="takeover-history">
                        <h3>Takeover History</h3>
                        <div className="history-list">
                            {takeoverHistory.map(item => (
                                <div key={item.id} className="history-item">
                                    <div className="history-info">
                                        <h4>{item.electionTitle}</h4>
                                        <p>{item.reason}</p>
                                        <span className="history-date">
                                            Taken over: {new Date(item.takeoverDate).toLocaleString()}
                                        </span>
                                    </div>
                                    <span className={`status-badge ${item.status}`}>{item.status}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default TakeoverElections;