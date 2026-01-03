import React, { useState } from 'react';
import '../../styles/Auth.css';
import { authAPI } from '../../services/api';

const Register = ({ role }) => {
    const [formData, setFormData] = useState({
        cnic: '',
        full_name: '',
        email: '',
        password: '',
        confirmPassword: ''
    });
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState('');
    const [error, setError] = useState('');

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        setSuccess('');

        // Normalize CNIC: remove non-digits and validate
        const rawCnic = formData.cnic || '';
        const cnicDigits = rawCnic.replace(/\D/g, '');
        if (cnicDigits.length !== 13) {
            setError('CNIC must be exactly 13 digits (no dashes)');
            setLoading(false);
            return;
        }

        // Validate passwords match
        if (formData.password !== formData.confirmPassword) {
            setError('Passwords do not match');
            setLoading(false);
            return;
        }

        try {
            const payload = {
                cnic: cnicDigits,
                full_name: formData.full_name,
                email: formData.email,
                password: formData.password,
                role: role === 'commission' ? 'election_commission' : role
            };
            try {
                const res = await authAPI.register(payload);
                if (res?.data?.user) {
                    setSuccess(`Registration successful! ${role === 'admin' || role === 'commission' ? 'Your account is pending verification.' : 'You can now login.'}`);
                    setFormData({ cnic: '', full_name: '', email: '', password: '', confirmPassword: '' });
                } else {
                    setSuccess('Registration successful');
                }
            } catch (err) {
                // Do not fallback to mocked registration; show network/back-end errors
                if (!err.response) {
                    setError('Network error: unable to reach server. Please try again later.');
                } else {
                    const backendError = err.response?.data?.error || err.response?.data?.message;
                    if (backendError) {
                        if (typeof backendError === 'object') {
                            const messages = Object.values(backendError).flat().join(' ');
                            setError(messages);
                        } else {
                            setError(backendError);
                        }
                    } else {
                        throw err;
                    }
                }
            }
            setLoading(false);
        } catch (err) {
            setError(err.response?.data?.message || err.message || 'Registration failed. Please try again.');
            setLoading(false);
        }
    };

    return (
        <form className="auth-form" onSubmit={handleSubmit}>
            <div className="form-group">
                <label htmlFor="cnic">CNIC Number *</label>
                <input
                    type="text"
                    id="cnic"
                    name="cnic"
                    value={formData.cnic}
                    onChange={handleChange}
                    placeholder="XXXXX-XXXXXXX-X"
                    required
                    className="form-input"
                />
            </div>
            
            <div className="form-group">
                <label htmlFor="full_name">Full Name *</label>
                <input
                    type="text"
                    id="full_name"
                    name="full_name"
                    value={formData.full_name}
                    onChange={handleChange}
                    placeholder="Enter your full name"
                    required
                    className="form-input"
                />
            </div>
            
            <div className="form-group">
                <label htmlFor="email">Email Address</label>
                <input
                    type="email"
                    id="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="Enter your email"
                    className="form-input"
                />
            </div>
            
            <div className="form-group">
                <label htmlFor="password">Password *</label>
                <input
                    type="password"
                    id="password"
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="Create a password"
                    required
                    className="form-input"
                />
                <small className="form-hint">Minimum 8 characters with letters and numbers</small>
            </div>
            
            <div className="form-group">
                <label htmlFor="confirmPassword">Confirm Password *</label>
                <input
                    type="password"
                    id="confirmPassword"
                    name="confirmPassword"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    placeholder="Confirm your password"
                    required
                    className="form-input"
                />
            </div>
            
            {error && <div className="error-message">{error}</div>}
            {success && <div className="success-message">{success}</div>}
            
            <button type="submit" className="submit-btn" disabled={loading}>
                {loading ? (
                    <span className="loading-spinner"></span>
                ) : (
                    'Register'
                )}
            </button>
            
            <div className="form-footer">
                <p className="terms-text">
                    By registering, you agree to our <a href="/terms">Terms of Service</a> and <a href="/privacy">Privacy Policy</a>
                </p>
            </div>
        </form>
    );
};

export default Register;