import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const Dashboard = () => {
    const navigate = useNavigate();

    useEffect(() => {
        const user = JSON.parse(localStorage.getItem('user') || '{}');
        
        switch(user.role) {
            case 'voter':
                navigate('/voter/dashboard');
                break;
            case 'admin':
                navigate('/admin/dashboard');
                break;
            case 'commission':
                navigate('/commission/dashboard');
                break;
            default:
                navigate('/auth');
        }
    }, [navigate]);

    return (
        <div className="dashboard-redirect">
            <div className="loading-spinner"></div>
            <p>Redirecting to your dashboard...</p>
        </div>
    );
};

export default Dashboard;