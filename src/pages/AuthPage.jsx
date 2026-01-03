import React, { useState } from 'react';
import Login from '../components/Auth/Login';
import Register from '../components/Auth/Register';
import RoleSelector from '../components/Auth/RoleSelector';
import '../styles/Auth.css';

const AuthPage = () => {
    const [activeTab, setActiveTab] = useState('login');
    const [selectedRole, setSelectedRole] = useState('voter');

    return (
        <div className="auth-page">
            <div className="auth-container">
                <div className="auth-header">
                    <h2 className="auth-title">UET Voting System</h2>
                    <p className="auth-subtitle">Secure and Transparent Voting Platform</p>
                </div>

                <div className="role-selector-section">
                    <RoleSelector 
                        selectedRole={selectedRole} 
                        onRoleChange={setSelectedRole} 
                    />
                </div>

                <div className="auth-tabs">
                    <button
                        className={`tab-btn ${activeTab === 'login' ? 'active' : ''}`}
                        onClick={() => setActiveTab('login')}
                    >
                        Login
                    </button>
                    <button
                        className={`tab-btn ${activeTab === 'register' ? 'active' : ''}`}
                        onClick={() => setActiveTab('register')}
                    >
                        Register
                    </button>
                </div>

                <div className="auth-content">
                    {activeTab === 'login' ? (
                        <Login role={selectedRole} />
                    ) : (
                        <Register role={selectedRole} />
                    )}
                </div>

                <div className="auth-info">
                    <p className="info-text">
                        {selectedRole === 'voter' && 'Register with your CNIC to vote in elections'}
                        {selectedRole === 'admin' && 'Admin portal for managing elections and users'}
                        {selectedRole === 'commission' && 'Election Commission portal for overseeing elections'}
                    </p>
                </div>
            </div>
        </div>
    );
};

export default AuthPage;