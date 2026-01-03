import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import VotingScreen from './VotingScreen';
import Results from './Results';
import { voterAPI } from '../../services/api';
import '../../styles/Dashboard.css';

const VoterDashboard = () => {
    const [activeView, setActiveView] = useState('elections');
    const [activeElection, setActiveElection] = useState(null);
    const [user, setUser] = useState(null);
    const [elections, setElections] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const navigate = useNavigate();

    useEffect(() => {
        const userData = localStorage.getItem('user');
        if (userData) {
            setUser(JSON.parse(userData));
            fetchElections();
        } else {
            navigate('/auth');
        }
    }, [navigate]);

    const fetchElections = async () => {
        setLoading(true);
        try {
            const response = await voterAPI.getDashboard();
            setElections(response.data.active_elections || []);
            setError('');
        } catch (err) {
            setError('Failed to fetch elections');
            console.error(err);
        }
        setLoading(false);
    };

    const handleVote = async (electionId, candidateId) => {
        try {
            await voterAPI.castVote(electionId, candidateId);
            // Refresh elections to update vote status
            await fetchElections();
            setActiveView('results');
        } catch (err) {
            setError(err.response?.data?.error || 'Failed to cast vote');
            console.error(err);
        }
    };

    const handleBackToElections = () => {
        setActiveView('elections');
        setActiveElection(null);
    };

    if (!user) return <div>Loading...</div>;

    return (
        <div className="dashboard">
            <div className="dashboard-header">
                <div className="user-info">
                    <h2>Welcome, {user.name}</h2>
                    <p className="user-role">Voter | CNIC: {user.cnic}</p>
                </div>
            </div>

            <div className="dashboard-nav">
                <button 
                    className={`nav-btn ${activeView === 'elections' ? 'active' : ''}`}
                    onClick={() => setActiveView('elections')}
                >
                    🗳️ Elections
                </button>
                <button 
                    className={`nav-btn ${activeView === 'results' ? 'active' : ''}`}
                    onClick={() => setActiveView('results')}
                >
                    📊 Results
                </button>
                <button 
                    className={`nav-btn ${activeView === 'profile' ? 'active' : ''}`}
                    onClick={() => setActiveView('profile')}
                >
                    👤 Profile
                </button>
            </div>

            {error && <div className="error-message">{error}</div>}

            <div className="dashboard-content">
                {activeView === 'elections' && (
                    <div className="elections-section">
                        <h3 className="section-title">Available Elections</h3>
                        {loading ? (
                            <p>Loading elections...</p>
                        ) : elections.length > 0 ? (
                            <div className="elections-grid">
                                {elections.map(election => (
                                    <div key={election.id} className="election-card">
                                        <div className="election-header">
                                            <span className={`status-badge ${election.status}`}>
                                                {election.status}
                                            </span>
                                            <h4>{election.title}</h4>
                                        </div>
                                        <p className="election-description">{election.description}</p>
                                        <div className="election-dates">
                                            <span>📅 Starts: {election.start_date}</span>
                                            <span>📅 Ends: {election.end_date}</span>
                                        </div>
                                        {election.status === 'started' && (
                                            <button 
                                                className="btn btn-vote"
                                                onClick={() => {
                                                    setActiveElection(election);
                                                    setActiveView('vote');
                                                }}
                                            >
                                                Vote Now
                                            </button>
                                        )}
                                        {election.status !== 'started' && (
                                            <button className="btn" disabled>
                                                {election.status === 'completed' ? 'Voting Ended' : 'Not Started'}
                                            </button>
                                        )}
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <p>No elections available at the moment.</p>
                        )}
                    </div>
                )}

                {activeView === 'vote' && activeElection && (
                    <VotingScreen 
                        election={activeElection}
                        onVote={handleVote}
                        onBack={handleBackToElections}
                    />
                )}

                {activeView === 'results' && (
                    <Results />
                )}

                {activeView === 'profile' && (
                    <div className="profile-section">
                        <h3 className="section-title">Your Profile</h3>
                        <div className="profile-card">
                            <div className="profile-info">
                                <div className="info-item">
                                    <strong>Full Name:</strong> {user.name}
                                </div>
                                <div className="info-item">
                                    <strong>CNIC:</strong> {user.cnic}
                                </div>
                                <div className="info-item">
                                    <strong>Role:</strong> {user.role}
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default VoterDashboard;