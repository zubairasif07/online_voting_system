import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import '../../styles/Auth.css';
import { authAPI } from '../../services/api';

const ResetPassword = () => {
    const [cnic, setCnic] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setMessage('');

        const digits = (cnic || '').replace(/\D/g, '');
        if (digits.length !== 13) {
            setError('CNIC must be exactly 13 digits');
            return;
        }

        if (!newPassword || newPassword.length < 6) {
            setError('Password must be at least 6 characters');
            return;
        }

        if (newPassword !== confirmPassword) {
            setError('Passwords do not match');
            return;
        }

        setLoading(true);
        try {
            const resp = await authAPI.resetPassword(digits, newPassword);
            setMessage(resp.data?.message || 'Password reset successful');
            setTimeout(() => navigate('/auth'), 1200);
        } catch (err) {
            setError(err.response?.data?.error || err.response?.data?.message || 'Reset failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <form className="auth-form" onSubmit={handleSubmit}>
            <div className="form-group">
                <label htmlFor="cnic">CNIC Number</label>
                <input id="cnic" name="cnic" value={cnic} onChange={e => setCnic(e.target.value)} placeholder="XXXXX-XXXXXXX-X" className="form-input" />
            </div>

            <div className="form-group">
                <label htmlFor="newPassword">New Password</label>
                <input id="newPassword" type="password" value={newPassword} onChange={e => setNewPassword(e.target.value)} className="form-input" />
            </div>

            <div className="form-group">
                <label htmlFor="confirmPassword">Confirm Password</label>
                <input id="confirmPassword" type="password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} className="form-input" />
            </div>

            {error && <div className="error-message">{error}</div>}
            {message && <div className="success-message">{message}</div>}

            <button type="submit" className="submit-btn" disabled={loading}>{loading ? 'Resetting...' : 'Reset Password'}</button>
        </form>
    );
};

export default ResetPassword;
