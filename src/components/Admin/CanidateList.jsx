import React from 'react';
import '../../styles/Components.css';

const CandidateList = ({ candidates, onSelectCandidate }) => {
    return (
        <div className="candidate-list">
            <h3 className="list-title">Candidates</h3>
            <div className="candidates-grid">
                {candidates.map(candidate => (
                    <div key={candidate.id} className="candidate-card">
                        <div className="candidate-avatar">
                            {candidate.name.charAt(0)}
                        </div>
                        <div className="candidate-info">
                            <h4 className="candidate-name">{candidate.name}</h4>
                            <p className="candidate-party">{candidate.symbol || candidate.party}</p>
                            <p className="candidate-manifesto">{candidate.description || candidate.manifesto}</p>
                        </div>
                        <button 
                            className="btn btn-select"
                            onClick={() => onSelectCandidate(candidate.id)}
                        >
                            Select
                        </button>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default CandidateList;