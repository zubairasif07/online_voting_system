import React, { useState } from 'react';
import { adminAPI } from '../../services/api';
import '../../styles/AdminComponents.css';

const CreateElection = ({ onElectionCreated }) => {
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        startDate: '',
        endDate: '',
        status: 'upcoming'
    });

    const [candidates, setCandidates] = useState([]);
    const [newCandidate, setNewCandidate] = useState({
        name: '',
        party: ''
    });
    
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleAddCandidate = () => {
        if (newCandidate.name && newCandidate.party) {
            setCandidates([...candidates, { ...newCandidate, id: Date.now() }]);
            setNewCandidate({ name: '', party: '' });
        }
    };

    const handleRemoveCandidate = (id) => {
        setCandidates(candidates.filter(c => c.id !== id));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        
        try {
            // Create election
            const electionResponse = await adminAPI.createElection(formData);
            const electionId = electionResponse.data.election_id;
            
            // Create candidates for this election
            for (const candidate of candidates) {
                await adminAPI.createCandidate({
                    election_id: electionId,
                    name: candidate.name,
                    party: candidate.party,
                    manifesto: candidate.manifesto || candidate.description || ''
                });
            }
            
            alert('Election created successfully!');
            
            // Reset form
            setFormData({
                title: '',
                description: '',
                startDate: '',
                endDate: '',
                status: 'upcoming'
            });
            setCandidates([]);
            
            // Call callback if provided
            if (onElectionCreated) {
                onElectionCreated();
            }
        } catch (err) {
            const errorMessage = err.response?.data?.error || err.response?.data?.message || 'Failed to create election';
            setError(typeof errorMessage === 'object' ? JSON.stringify(errorMessage) : errorMessage);
            console.error('Election creation error:', err);
        }
        setLoading(false);
    };

    return (
        <div className="create-election">
            <h2>Create New Election</h2>
            {error && <div className="error-message">{error}</div>}
            
            <form onSubmit={handleSubmit} className="election-form">
                <div className="form-section">
                    <h3>Basic Information</h3>
                    <div className="form-group">
                        <label>Election Title *</label>
                        <input
                            type="text"
                            name="title"
                            value={formData.title}
                            onChange={handleChange}
                            placeholder="e.g., Student Council Election 2024"
                            required
                        />
                    </div>
                    <div className="form-group">
                        <label>Description *</label>
                        <textarea
                            name="description"
                            value={formData.description}
                            onChange={handleChange}
                            placeholder="Describe the purpose and scope of this election"
                            rows="3"
                            required
                        />
                    </div>
                </div>

                <div className="form-section">
                    <h3>Schedule</h3>
                    <div className="form-group-row">
                        <div className="form-group">
                            <label>Start Date *</label>
                            <input
                                type="date"
                                name="startDate"
                                value={formData.startDate}
                                onChange={handleChange}
                                required
                            />
                        </div>
                        <div className="form-group">
                            <label>End Date *</label>
                            <input
                                type="date"
                                name="endDate"
                                value={formData.endDate}
                                onChange={handleChange}
                                required
                            />
                        </div>
                    </div>
                </div>

                <div className="form-section">
                    <h3>Candidates</h3>
                    <div className="add-candidate">
                        <div className="form-group-row">
                            <input
                                type="text"
                                placeholder="Candidate Name"
                                value={newCandidate.name}
                                onChange={(e) => setNewCandidate({...newCandidate, name: e.target.value})}
                            />
                            <input
                                type="text"
                                placeholder="Party/Group"
                                value={newCandidate.party}
                                onChange={(e) => setNewCandidate({...newCandidate, party: e.target.value})}
                            />
                        </div>
                        <button
                            type="button"
                            className="btn-add-candidate"
                            onClick={handleAddCandidate}
                            disabled={!newCandidate.name || !newCandidate.party}
                        >
                            Add Candidate
                        </button>
                    </div>

                    {candidates.length > 0 && (
                        <div className="candidates-list">
                            <h4>Added Candidates ({candidates.length})</h4>
                            {candidates.map(candidate => (
                                <div key={candidate.id} className="candidate-item">
                                    <div className="candidate-info">
                                        <strong>{candidate.name}</strong>
                                        <span className="candidate-party">{candidate.party}</span>
                                    </div>
                                    <button
                                        type="button"
                                        className="btn-remove"
                                        onClick={() => handleRemoveCandidate(candidate.id)}
                                    >
                                        Remove
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                <div className="form-actions">
                    <button type="submit" className="btn btn-primary" disabled={loading}>
                        {loading ? 'Creating...' : 'Create Election'}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default CreateElection;