import React, { useState, useEffect } from 'react';
import { commissionAPI } from '../../services/api';
import '../../styles/CommissionComponents.css';

const VerifyCandidates = ({ onRefresh }) => {
    const [candidatesByElection, setCandidatesByElection] = useState({});
    const [elections, setElections] = useState([]);
    const [selectedElection, setSelectedElection] = useState('all');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [verifying, setVerifying] = useState(false);

    useEffect(() => {
        fetchCandidates();
    }, []);

    const fetchCandidates = async () => {
        try {
            setLoading(true);
            const response = await commissionAPI.getDashboard();
            
            if (response.data && response.data.elections) {
                const electionsList = response.data.elections;
                setElections(electionsList);
                
                // Organize candidates by election
                const byElection = {};
                electionsList.forEach(election => {
                    byElection[election.id] = election.candidates || [];
                });
                setCandidatesByElection(byElection);
            }
            setError(null);
        } catch (err) {
            console.error('Error fetching candidates:', err);
            setError('Failed to load candidates');
        } finally {
            setLoading(false);
        }
    };

    const handleVerify = async (candidateId) => {
        const candidate = findCandidateById(candidateId);
        if (window.confirm(`Verify candidate ${candidate.name} for ${getElectionTitle(candidate.election_id)}?`)) {
            try {
                setVerifying(true);
                await commissionAPI.verifyCandidate(candidateId, 'approve');
                
                // Update local state
                setCandidatesByElection(prev => {
                    const updated = { ...prev };
                    Object.keys(updated).forEach(electionId => {
                        updated[electionId] = updated[electionId].map(c => 
                            c.id === candidateId ? { ...c, is_verified: true } : c
                        );
                    });
                    return updated;
                });
                
                if (onRefresh) onRefresh();
                alert('Candidate verified successfully!');
            } catch (err) {
                console.error('Error verifying candidate:', err);
                alert('Failed to verify candidate');
            } finally {
                setVerifying(false);
            }
        }
    };

    const handleReject = async (candidateId) => {
        const candidate = findCandidateById(candidateId);
        if (window.confirm(`Reject candidate ${candidate.name}?`)) {
            try {
                setVerifying(true);
                await commissionAPI.verifyCandidate(candidateId, 'reject');
                
                // Update local state
                setCandidatesByElection(prev => {
                    const updated = { ...prev };
                    Object.keys(updated).forEach(electionId => {
                        updated[electionId] = updated[electionId].filter(c => c.id !== candidateId);
                    });
                    return updated;
                });
                
                if (onRefresh) onRefresh();
                alert('Candidate rejected');
            } catch (err) {
                console.error('Error rejecting candidate:', err);
                alert('Failed to reject candidate');
            } finally {
                setVerifying(false);
            }
        }
    };

    const findCandidateById = (id) => {
        for (const electionId in candidatesByElection) {
            const candidate = candidatesByElection[electionId].find(c => c.id === id);
            if (candidate) {
                return { ...candidate, election_id: parseInt(electionId) };
            }
        }
        return null;
    };

    const getElectionTitle = (electionId) => {
        const election = elections.find(e => e.id === electionId);
        return election ? election.title : 'Unknown Election';
    };

    const filteredCandidates = selectedElection === 'all'
        ? Object.values(candidatesByElection).flat()
        : candidatesByElection[selectedElection] || [];

    const pendingCandidates = filteredCandidates.filter(c => !c.is_verified);
    const verifiedCandidates = filteredCandidates.filter(c => c.is_verified);

    return (
        <div className="verify-candidates">
            <div className="section-header">
                <h2>Candidate Verification</h2>
                <div className="controls">
                    <select 
                        value={selectedElection}
                        onChange={(e) => setSelectedElection(e.target.value)}
                        className="filter-select"
                    >
                        <option value="all">All Elections</option>
                        {elections.map(election => (
                            <option key={election.id} value={election.id}>
                                {election.title}
                            </option>
                        ))}
                    </select>
                    <button 
                        className="btn btn-primary"
                        onClick={fetchCandidates}
                    >
                        🔄 Refresh
                    </button>
                </div>
            </div>

            {loading ? (
                <p>Loading candidates...</p>
            ) : error ? (
                <p className="error">{error}</p>
            ) : (
                <>
                    {/* Pending Candidates */}
                    <div className="candidates-section">
                        <h3>⏳ Pending Verification ({pendingCandidates.length})</h3>
                        {pendingCandidates.length > 0 ? (
                            <div className="candidates-grid">
                                {pendingCandidates.map(candidate => (
                                    <div key={candidate.id} className="candidate-card pending-card">
                                        <div className="candidate-header">
                                            <div className="candidate-basic">
                                                <h3>{candidate.name}</h3>
                                                <div className="candidate-meta">
                                                    <span className="position">{getElectionTitle(selectedElection === 'all' ? findCandidateById(candidate.id).election_id : selectedElection)}</span>
                                                </div>
                                            </div>
                                            <span className="status-badge pending">PENDING</span>
                                        </div>

                                        <div className="candidate-details">
                                            <div className="detail-item">
                                                <strong>Symbol:</strong>
                                                <span>{candidate.symbol}</span>
                                            </div>
                                            <div className="detail-item">
                                                <strong>Description:</strong>
                                                <p>{candidate.description}</p>
                                            </div>
                                            <div className="detail-item">
                                                <strong>Submitted:</strong>
                                                <span>{new Date(candidate.created_at).toLocaleString()}</span>
                                            </div>
                                        </div>

                                        <div className="verification-actions">
                                            <button 
                                                className="btn btn-verify"
                                                onClick={() => handleVerify(candidate.id)}
                                                disabled={verifying}
                                            >
                                                ✅ Approve
                                            </button>
                                            <button 
                                                className="btn btn-reject"
                                                onClick={() => handleReject(candidate.id)}
                                                disabled={verifying}
                                            >
                                                ❌ Reject
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="no-candidates">
                                <p>✅ All candidates verified! No pending verifications.</p>
                            </div>
                        )}
                    </div>

                    {/* Verified Candidates */}
                    <div className="candidates-section">
                        <h3>✅ Verified Candidates ({verifiedCandidates.length})</h3>
                        {verifiedCandidates.length > 0 ? (
                            <div className="candidates-grid">
                                {verifiedCandidates.map(candidate => (
                                    <div key={candidate.id} className="candidate-card verified-card">
                                        <div className="candidate-header">
                                            <div className="candidate-basic">
                                                <h3>{candidate.name}</h3>
                                                <div className="candidate-meta">
                                                    <span className="position">{getElectionTitle(selectedElection === 'all' ? findCandidateById(candidate.id).election_id : selectedElection)}</span>
                                                </div>
                                            </div>
                                            <span className="status-badge verified">VERIFIED</span>
                                        </div>

                                        <div className="candidate-details">
                                            <div className="detail-item">
                                                <strong>Symbol:</strong>
                                                <span>{candidate.symbol}</span>
                                            </div>
                                            <div className="detail-item">
                                                <strong>Description:</strong>
                                                <p>{candidate.description}</p>
                                            </div>
                                            <div className="detail-item">
                                                <strong>Verified by:</strong>
                                                <span>{candidate.verified_by || 'Commission'}</span>
                                            </div>
                                            <div className="detail-item">
                                                <strong>Verified at:</strong>
                                                <span>{candidate.updated_at ? new Date(candidate.updated_at).toLocaleString() : 'N/A'}</span>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="no-candidates">
                                <p>No verified candidates yet.</p>
                            </div>
                        )}
                    </div>
                </>
            )}
        </div>
    );
};

export default VerifyCandidates;