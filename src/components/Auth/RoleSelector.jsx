import React from 'react';
import '../../styles/Auth.css';

const RoleSelector = ({ selectedRole, onRoleChange }) => {
    const roles = [
        { value: 'voter', label: 'Voter', icon: '👤', description: 'Cast your vote in elections' },
        { value: 'admin', label: 'Admin', icon: '🛡️', description: 'Manage elections and users' },
        { value: 'commission', label: 'Election Commission', icon: '⚖️', description: 'Oversee and verify elections' }
    ];

    return (
        <div className="role-selector">
            {roles.map(role => (
                <div
                    key={role.value}
                    className={`role-card ${selectedRole === role.value ? 'selected' : ''}`}
                    onClick={() => onRoleChange(role.value)}
                >
                    <div className="role-icon">{role.icon}</div>
                    <div className="role-info">
                        <h4 className="role-title">{role.label}</h4>
                        <p className="role-description">{role.description}</p>
                    </div>
                    {selectedRole === role.value && (
                        <div className="selected-indicator">✓</div>
                    )}
                </div>
            ))}
        </div>
    );
};

export default RoleSelector;