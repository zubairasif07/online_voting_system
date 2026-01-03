import React, { useState, useEffect, useRef } from 'react';
import { commissionAPI } from '../../services/api';
import '../../styles/CommissionComponents.css';

const ManageResults = ({ onRefresh }) => {
    const [elections, setElections] = useState([]);
    const [selectedElection, setSelectedElection] = useState(null);
    const [isPublishing, setIsPublishing] = useState(false);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        fetchElections();
    }, []);

    useEffect(() => {
        return () => {
            stopElectionPolling();
        };
    }, []);

    const fetchElections = async () => {
        try {
            setLoading(true);
            const response = await commissionAPI.getDashboard();
            
            if (response.data && response.data.elections) {
                setElections(response.data.elections);
            }
            setError(null);
        } catch (err) {
            console.error('Error fetching elections:', err);
            setError('Failed to load elections');
        } finally {
            setLoading(false);
        }
    };

    const handleSelectElection = async (election) => {
        setSelectedElection(election);
        // Immediately fetch detailed results (if any) and then start short-interval polling
        try {
            const detailsResponse = await commissionAPI.getElectionDetails(election.id);
            if (detailsResponse.data && detailsResponse.data.results) {
                // map vote counts into selectedElection candidates if present
                const mapped = { ...election };
                mapped.candidates = mapped.candidates?.map(c => {
                    const found = detailsResponse.data.results.find(r => r.candidate_id === c.id);
                    return { ...c, vote_count: found ? found.votes : (c.vote_count || 0) };
                }) || [];
                setSelectedElection(mapped);
            }
        } catch (err) {
            console.error('Error fetching election details:', err);
        }
        // start polling for live vote updates for this election
        startElectionPolling(election.id);
    };

    // Polling control
    const pollRef = useRef(null);
    const startElectionPolling = (electionId) => {
        stopElectionPolling();
        pollRef.current = setInterval(async () => {
            try {
                const resp = await commissionAPI.streamVotes(electionId);
                if (resp.data && resp.data.elections && resp.data.elections.length > 0) {
                    const ev = resp.data.elections[0];
                    setSelectedElection(prev => {
                        if (!prev) return prev;
                        const updated = { ...prev };
                        updated.candidates = updated.candidates?.map(c => {
                            const found = ev.candidates.find(x => x.id === c.id);
                            return { ...c, vote_count: found ? found.votes : (c.vote_count || 0) };
                        }) || [];
                        return updated;
                    });
                }
            } catch (err) {
                // ignore
            }
        }, 2000);
    };

    const stopElectionPolling = () => {
        try { clearInterval(pollRef.current); } catch (e) {}
        pollRef.current = null;
    };

    const handlePublishResults = async () => {
        if (!selectedElection) return;
        
        if (window.confirm(`Publish results for "${selectedElection.title}"?`)) {
            try {
                setIsPublishing(true);
                await commissionAPI.manageResults(selectedElection.id, 'finalize');
                
                // Update local state
                setElections(elections.map(e => 
                    e.id === selectedElection.id ? {
                        ...e, 
                        is_results_published: true,
                        results_published_at: new Date().toISOString()
                    } : e
                ));
                
                setSelectedElection({
                    ...selectedElection,
                    is_results_published: true,
                    results_published_at: new Date().toISOString()
                });
                
                if (onRefresh) onRefresh();
                alert('Results published successfully!');
            } catch (err) {
                console.error('Error publishing results:', err);
                alert('Failed to publish results');
            } finally {
                setIsPublishing(false);
            }
        }
    };

    const calculateWinner = () => {
        if (!selectedElection || !selectedElection.candidates || selectedElection.candidates.length === 0) {
            return null;
        }
        return selectedElection.candidates.reduce((prev, current) => 
            (current.vote_count || 0) > (prev.vote_count || 0) ? current : prev
        );
    };

    const getTotalVotes = () => {
        if (!selectedElection || !selectedElection.candidates) return 0;
        return selectedElection.candidates.reduce((sum, c) => sum + (c.vote_count || 0), 0);
    };

    const completedElections = elections.filter(e => e.status === 'completed');

    return (
        <div className="manage-results">
            <div className="section-header">
                <h2>Manage Election Results</h2>
                <p className="section-subtitle">
                    Publish official results after election completion
                </p>
            </div>

            <div className="results-container">
                {/* Elections List */}
                <div className="elections-sidebar">
                    <h3>Completed Elections ({completedElections.length})</h3>
                    <div className="elections-list">
                        {loading ? (
                            <p>Loading elections...</p>
                        ) : error ? (
                            <p className="error">{error}</p>
                        ) : completedElections.length > 0 ? (
                            completedElections.map(election => (
                                <div 
                                    key={election.id}
                                    className={`election-item ${selectedElection?.id === election.id ? 'active' : ''}`}
                                    onClick={() => handleSelectElection(election)}
                                >
                                    <div className="election-info">
                                        <h4>{election.title}</h4>
                                        <div className="election-meta">
                                            <span className={`status ${election.status}`}>
                                                {election.status}
                                            </span>
                                            <span className={`results-status ${election.is_results_published ? 'published' : 'unpublished'}`}>
                                                {election.is_results_published ? 'Published' : 'Unpublished'}
                                            </span>
                                        </div>
                                    </div>
                                    {election.is_results_published && (
                                        <span className="published-badge">📢 Published</span>
                                    )}
                                </div>
                            ))
                        ) : (
                            <div className="no-elections">
                                <p>No completed elections</p>
                            </div>
                        )}
                    </div>
                </div>

                {/* Results Panel */}
                <div className="results-panel">
                    {selectedElection ? (
                        <div className="results-details">
                            <div className="results-header">
                                <h3>{selectedElection.title} - Results</h3>
                                <div className="results-actions">
                                    {selectedElection.is_results_published ? (
                                        <>
                                            <button 
                                                className="btn btn-secondary"
                                                onClick={async () => {
                                                    try {
                                                        const resp = await commissionAPI.downloadResults(selectedElection.id);
                                                        const blob = new Blob([resp.data], { type: 'text/csv' });
                                                        const url = window.URL.createObjectURL(blob);
                                                        const a = document.createElement('a');
                                                        a.href = url;
                                                        const filename = `results_${selectedElection.id}_${new Date().toISOString().slice(0,10)}.csv`;
                                                        a.download = filename;
                                                        document.body.appendChild(a);
                                                        a.click();
                                                        a.remove();
                                                        window.URL.revokeObjectURL(url);
                                                    } catch (err) {
                                                        console.error('Download failed', err);
                                                        alert('Failed to download report');
                                                    }
                                                }}
                                            >
                                                📥 Download Report
                                            </button>
                                        </>
                                    ) : (
                                        <button 
                                            className="btn btn-primary"
                                            onClick={handlePublishResults}
                                            disabled={isPublishing}
                                        >
                                            {isPublishing ? 'Publishing...' : '📢 Publish Results'}
                                        </button>
                                    )}
                                </div>
                            </div>

                            {selectedElection.status === 'completed' ? (
                                <>
                                    <div className="results-summary">
                                        <div className="summary-card">
                                            <h4>Total Votes</h4>
                                            <span className="summary-number">
                                                {getTotalVotes()}
                                            </span>
                                        </div>
                                        <div className="summary-card">
                                            <h4>Candidates</h4>
                                            <span className="summary-number">
                                                {selectedElection.candidates?.length || 0}
                                            </span>
                                        </div>
                                        <div className="summary-card">
                                            <h4>Winner</h4>
                                            <span className="summary-winner">
                                                {calculateWinner()?.name || 'TBD'}
                                            </span>
                                        </div>
                                    </div>

                                    {selectedElection.candidates && selectedElection.candidates.length > 0 ? (
                                        <div className="candidate-results">
                                            <h4>Candidate Performance</h4>
                                            <table className="results-table">
                                                <thead>
                                                    <tr>
                                                        <th>Candidate</th>
                                                        <th>Symbol</th>
                                                        <th>Votes</th>
                                                        <th>Percentage</th>
                                                        <th>Status</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {selectedElection.candidates.map(candidate => {
                                                        const totalVotes = getTotalVotes();
                                                        const percentage = totalVotes > 0 ? ((candidate.vote_count || 0) / totalVotes * 100).toFixed(2) : 0;
                                                        const winner = calculateWinner();
                                                        return (
                                                            <tr key={candidate.id}>
                                                                <td>
                                                                    <strong>{candidate.name}</strong>
                                                                    {winner && candidate.id === winner.id && (
                                                                        <span className="winner-badge">🏆</span>
                                                                    )}
                                                                </td>
                                                                <td>{candidate.symbol}</td>
                                                                <td>
                                                                    <div className="vote-progress">
                                                                        <div 
                                                                            className="progress-bar"
                                                                            style={{width: `${percentage}%`}}
                                                                        ></div>
                                                                        <span>{candidate.vote_count || 0}</span>
                                                                    </div>
                                                                </td>
                                                                <td>{percentage}%</td>
                                                                <td>
                                                                    {winner && candidate.id === winner.id ? (
                                                                        <span className="status-winner">Winner</span>
                                                                    ) : (
                                                                        <span className="status-lost">Lost</span>
                                                                    )}
                                                                </td>
                                                            </tr>
                                                        );
                                                    })}
                                                </tbody>
                                            </table>
                                        </div>
                                    ) : (
                                        <div className="no-candidates-results">
                                            <p>No candidate data available for this election.</p>
                                        </div>
                                    )}

                                    {calculateWinner() && (
                                        <div className="results-preview">
                                            <h4>Results Preview</h4>
                                            <div className="preview-card">
                                                <h5>Official Results Announcement</h5>
                                                <p>
                                                    The Election Commission hereby announces the official results 
                                                    of {selectedElection.title}. The election concluded with a total
                                                    of {getTotalVotes()} votes cast.
                                                </p>
                                                <div className="winner-announcement">
                                                    <h3>🏆 Winner: {calculateWinner().name}</h3>
                                                    <p>Symbol: {calculateWinner().symbol}</p>
                                                    <p>Total Votes: {calculateWinner().vote_count} ({((calculateWinner().vote_count / getTotalVotes()) * 100).toFixed(2)}%)</p>
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                </>
                            ) : (
                                <div className="results-not-available">
                                    <div className="empty-state">
                                        <span className="empty-icon">📊</span>
                                        <h4>Results Not Available Yet</h4>
                                        <p>
                                            Election is still {selectedElection.status}. 
                                            Results will be available after the election completes.
                                        </p>
                                    </div>
                                </div>
                            )}
                        </div>
                    ) : (
                        <div className="empty-state">
                            <p>Select an election to view results</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default ManageResults;