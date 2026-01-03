import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import '../../styles/Auth.css';
import { authAPI } from '../../services/api';

const Login = ({ role }) => {
    const [formData, setFormData] = useState({
        cnic: '',
        password: ''
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const navigate = useNavigate();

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
        // Normalize CNIC: remove any non-digit characters and validate length
        const rawCnic = formData.cnic || '';
        const cnicDigits = rawCnic.replace(/\D/g, '');
        if (cnicDigits.length !== 13) {
            setError('CNIC must be exactly 13 digits (no dashes)');
            setLoading(false);
            return;
        }

        try {
            const res = await authAPI.login(cnicDigits, formData.password);
            // normalize possible token/user fields from backend
            const token = res.data?.token || res.data?.access_token || res.data?.data?.token;
            const user = res.data?.user || res.data?.data?.user || res.data?.user_data || res.data;

            if (!token) {
                setError('Invalid response from server');
                setLoading(false);
                return;
            }

            // normalize role string: map backend role names to frontend UI roles
            const roleRaw = (user?.role || user?.role_name || user?.type || '') + '';
            const roleRaw_lower = roleRaw.toLowerCase();
            // map backend 'election_commission' to frontend 'commission' 
            let role = roleRaw_lower;
            if (roleRaw_lower === 'election_commission') role = 'commission';
            
            const normalizedUser = { ...user, role };

            localStorage.setItem('token', token);
            localStorage.setItem('user', JSON.stringify(normalizedUser));

            if (role === 'voter') { navigate('/voter/dashboard'); return; }
            if (role === 'admin') { navigate('/admin/dashboard'); return; }
            if (role === 'commission' || role === 'election_commission') { navigate('/commission/dashboard'); return; }
            // fallback
            navigate('/');
        } catch (err) {
            const isNetworkError = !err.response;
            if (isNetworkError) {
                setError('Network error: unable to reach authentication server. Please try again later.');
            } else {
                setError(err.response?.data?.message || 'Login failed. Please try again.');
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <form className="auth-form" onSubmit={handleSubmit}>
            <div className="form-group">
                <label htmlFor="cnic">CNIC Number</label>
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
                <label htmlFor="password">Password</label>
                <input
                    type="password"
                    id="password"
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="Enter your password"
                    required
                    className="form-input"
                />
            </div>
            
            {error && <div className="error-message">{error}</div>}
            
            <button type="submit" className="submit-btn" disabled={loading}>
                {loading ? (
                    <span className="loading-spinner"></span>
                ) : (
                    'Login'
                )}
            </button>
            
            <div className="form-footer">
                <p className="form-help">
                    Forgot password? <a href="/reset-password">Reset here</a>
                </p>
            </div>
        </form>
    );
};

export default Login;



















