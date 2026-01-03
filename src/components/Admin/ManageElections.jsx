import React, { useState, useEffect } from 'react';
import { adminAPI } from '../../services/api';
import '../../styles/AdminComponents.css';

const ManageElections = () => {
    const [elections, setElections] = useState([]);
    const [filter, setFilter] = useState('all');
    const [editingElection, setEditingElection] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        fetchElections();
    }, []);

    const fetchElections = async () => {
        setLoading(true);
        try {
            const response = await adminAPI.getElections();
            setElections(response.data.elections || []);
            setError('');
        } catch (err) {
            setError('Failed to fetch elections');
            console.error(err);
        }
        setLoading(false);
    };

    const handleEdit = (election) => {
        setEditingElection({...election});
    };

    const handleSaveEdit = async () => {
        try {
            await adminAPI.updateElection(editingElection.id, editingElection);
            setEditingElection(null);
            fetchElections();
            alert('Election updated successfully!');
        } catch (err) {
            setError('Failed to update election');
            console.error(err);
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this election?')) {
            try {
                await adminAPI.deleteElection(id);
                fetchElections();
                alert('Election deleted successfully!');
            } catch (err) {
                setError('Failed to delete election');
                console.error(err);
            }
        }
    };

    const handleStatusChange = async (id, newStatus) => {
        try {
            // Map frontend status values to backend status enums
            let mappedStatus = newStatus;
            if (newStatus === 'upcoming') mappedStatus = 'draft';
            if (newStatus === 'active') mappedStatus = 'started';
            if (newStatus === 'published') mappedStatus = 'published';
            if (newStatus === 'completed') mappedStatus = 'completed';

            await adminAPI.updateElectionStatus(id, mappedStatus);
            fetchElections();
        } catch (err) {
            setError('Failed to update election status');
            console.error(err);
        }
    };

    const filteredElections = elections.filter(election => {
        if (filter === 'all') return true;
        return election.status === filter;
    });

    return (
        <div className="manage-elections">
            <div className="section-header">
                <h2>Manage Elections</h2>
                {error && <div className="error-message">{error}</div>}
                <div className="filter-controls">
                    <select 
                        value={filter}
                        onChange={(e) => setFilter(e.target.value)}
                        className="filter-select"
                    >
                        <option value="all">All Elections</option>
                        <option value="active">Active</option>
                        <option value="upcoming">Upcoming</option>
                        <option value="completed">Completed</option>
                    </select>
                </div>
            </div>

            {loading ? (
                <div className="loading">Loading elections...</div>
            ) : (
                <div className="elections-table-container">
                    <table className="elections-table">
                        <thead>
                            <tr>
                                <th>Title</th>
                                <th>Description</th>
                                <th>Start Date</th>
                                <th>End Date</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredElections.map(election => (
                                <tr key={election.id}>
                                    <td>
                                        <strong>{election.title}</strong>
                                    </td>
                                    <td className="description-cell">
                                        {election.description}
                                    </td>
                                    <td>{election.start_date}</td>
                                    <td>{election.end_date}</td>
                                    <td>
                                        <span className={`status-badge ${election.status}`}>
                                            {election.status}
                                        </span>
                                    </td>
                                    <td>
                                        <div className="action-buttons">
                                            <button 
                                                className="btn-action btn-edit"
                                                onClick={() => handleEdit(election)}
                                            >
                                                ✏️ Edit
                                            </button>
                                            <button 
                                                className="btn-action btn-delete"
                                                onClick={() => handleDelete(election.id)}
                                            >
                                                🗑️ Delete
                                            </button>
                                            <select 
                                                className="status-select"
                                                value={election.status}
                                                onChange={(e) => handleStatusChange(election.id, e.target.value)}
                                            >
                                                <option value="upcoming">Upcoming</option>
                                                <option value="active">Active</option>
                                                <option value="completed">Completed</option>
                                            </select>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {editingElection && (
                <div className="edit-modal">
                    <div className="modal-content">
                        <h3>Edit Election</h3>
                        <form>
                            <div className="form-group">
                                <label>Title</label>
                                <input 
                                    type="text" 
                                    value={editingElection.title}
                                    onChange={(e) => setEditingElection({...editingElection, title: e.target.value})}
                                />
                            </div>
                            <div className="form-group">
                                <label>Description</label>
                                <textarea 
                                    value={editingElection.description}
                                    onChange={(e) => setEditingElection({...editingElection, description: e.target.value})}
                                />
                            </div>
                            <div className="form-group-row">
                                <div className="form-group">
                                    <label>Start Date</label>
                                    <input 
                                        type="date" 
                                        value={editingElection.start_date}
                                        onChange={(e) => setEditingElection({...editingElection, start_date: e.target.value})}
                                    />
                                </div>
                                <div className="form-group">
                                    <label>End Date</label>
                                    <input 
                                        type="date" 
                                        value={editingElection.end_date}
                                        onChange={(e) => setEditingElection({...editingElection, end_date: e.target.value})}
                                    />
                                </div>
                            </div>
                            <div className="modal-actions">
                                <button 
                                    type="button" 
                                    className="btn btn-secondary"
                                    onClick={() => setEditingElection(null)}
                                >
                                    Cancel
                                </button>
                                <button 
                                    type="button" 
                                    className="btn btn-primary"
                                    onClick={handleSaveEdit}
                                >
                                    Save Changes
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ManageElections;