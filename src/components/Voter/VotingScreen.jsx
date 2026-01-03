import React, { useState, useEffect, useCallback } from 'react';
import { voterAPI } from '../../services/api';
import '../../styles/Components.css';

const VotingScreen = ({ election, onVote, onBack }) => {
    const [selectedCandidate, setSelectedCandidate] = useState(null);
    const [isConfirming, setIsConfirming] = useState(false);
    const [candidates, setCandidates] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const fetchCandidates = useCallback(async () => {
        setLoading(true);
        try {
            const response = await voterAPI.getCandidates(election.id);
            setCandidates(response.data || []);
            setError('');
        } catch (err) {
            setError('Failed to load candidates');
            console.error(err);
        }
        setLoading(false);
    }, [election.id]);

    useEffect(() => {
        if (election) {
            fetchCandidates();
        }
    }, [election, fetchCandidates]);

    const handleVote = () => {
        if (selectedCandidate) {
            onVote(election.id, selectedCandidate);
        }
    };

    const handleConfirmVote = () => {
        setIsConfirming(true);
        setTimeout(() => {
            handleVote();
        }, 2000);
    };

    if (loading) {
        return <div className="voting-screen"><p>Loading candidates...</p></div>;
    }

    if (error) {
        return <div className="voting-screen"><div className="error-message">{error}</div></div>;
    }

    return (
        <div className="voting-screen">
            <div className="voting-header">
                <button className="btn btn-back" onClick={onBack}>
                    ← Back to Elections
                </button>
                <h2 className="voting-title">{election.title}</h2>
                <p className="voting-instructions">
                    Select your preferred candidate. This action cannot be undone.
                </p>
            </div>

            <div className="candidates-section">
                <h3 className="section-title">Choose a Candidate</h3>
                <div className="candidates-grid">
                    {candidates.length > 0 ? (
                        candidates.map(candidate => (
                            <div 
                                key={candidate.id}
                                className={`candidate-card ${selectedCandidate === candidate.id ? 'selected' : ''}`}
                                onClick={() => setSelectedCandidate(candidate.id)}
                            >
                                <div className="candidate-symbol">{candidate.symbol || '🗳️'}</div>
                                <div className="candidate-details">
                                    <h4 className="candidate-name">{candidate.name}</h4>
                                    <p className="candidate-party">{candidate.symbol}</p>
                                    <p className="candidate-manifesto">{candidate.description || 'No description available'}</p>
                                </div>
                                {selectedCandidate === candidate.id && (
                                    <div className="selected-indicator">✓ Selected</div>
                                )}
                            </div>
                        ))
                    ) : (
                        <p>No candidates available for this election.</p>
                    )}
                </div>
            </div>

            <div className="voting-actions">
                {selectedCandidate && !isConfirming && (
                    <>
                        <p className="confirmation-text">
                            You are about to vote for <strong>{candidates.find(c => c.id === selectedCandidate)?.name}</strong>
                        </p>
                        <button className="btn btn-confirm" onClick={handleConfirmVote}>
                            Confirm Vote
                        </button>
                    </>
                )}
                
                {isConfirming && (
                    <div className="vote-processing">
                        <div className="loading-spinner"></div>
                        <p>Processing your vote...</p>
                    </div>
                )}

                {!selectedCandidate && !isConfirming && (
                    <p className="selection-prompt">Please select a candidate to vote</p>
                )}
            </div>
        </div>
    );
};

export default VotingScreen;