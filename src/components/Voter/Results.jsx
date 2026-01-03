import React, { useState, useEffect } from 'react';
import { voterAPI } from '../../services/api';
import '../../styles/Components.css';

const Results = () => {
    const [results, setResults] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        fetchResults();
    }, []);

    const fetchResults = async () => {
        setLoading(true);
        try {
            const response = await voterAPI.getResults();
            setResults(response.data || []);
            setError('');
        } catch (err) {
            setError('Failed to load results');
            console.error(err);
        }
        setLoading(false);
    };

    if (loading) {
        return <div className="results-section"><p>Loading results...</p></div>;
    }

    if (error) {
        return <div className="results-section"><div className="error-message">{error}</div></div>;
    }

    return (
        <div className="results-section">
            <h3 className="section-title">Election Results</h3>
            
            {results.length > 0 ? (
                <div className="current-results">
                    {results.map((electionResult, index) => (
                        <div key={index} className="results-card">
                            <div className="results-header">
                                <h5>{electionResult.election?.title || 'Election'}</h5>
                                <div className="election-status">
                                    Status: {electionResult.election?.status || 'completed'}
                                </div>
                            </div>
                            
                            <div className="results-progress">
                                {electionResult.results && electionResult.results.length > 0 ? (
                                    electionResult.results.map(candidate => {
                                        const totalVotes = electionResult.results.reduce((sum, c) => sum + c.votes, 0);
                                        const percentage = totalVotes > 0 ? ((candidate.votes / totalVotes) * 100).toFixed(1) : 0;
                                        return (
                                            <div key={candidate.candidate_id} className="candidate-result">
                                                <div className="result-info">
                                                    <span className="candidate-name">{candidate.candidate_name}</span>
                                                    <span className="vote-count">{candidate.votes} votes ({percentage}%)</span>
                                                </div>
                                                <div className="progress-bar">
                                                    <div 
                                                        className="progress-fill" 
                                                        style={{ width: `${percentage}%` }}
                                                    ></div>
                                                </div>
                                            </div>
                                        );
                                    })
                                ) : (
                                    <p>No results available yet.</p>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                <p>No completed elections to display.</p>
            )}
        </div>
    );
};

export default Results;