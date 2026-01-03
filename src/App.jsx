// src/App.jsx
import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Header from './components/Header';
import Footer from './components/Footer';
import Preloader from './components/Preloader';
import Home from './pages/Home';
import About from './pages/About';
import AuthPage from './pages/AuthPage';
import ResetPassword from './components/Auth/ResetPassword';
import VoterDashboard from './components/Voter/Dashboard';
import AdminDashboard from './components/Admin/Dashboard';
import CommissionDashboard from './components/ElectionCommission/Dashboard';
import './styles/main.css';
import './styles/Header.css';
import './styles/Footer.css';
import './styles/Auth.css';
import './styles/Dashboard.css';
import './styles/Components.css';
import './styles/Preloader.css';
import './components/Admin/Dashboard';
import './components/ElectionCommission/Dashboard';
import './styles/AdminComponents.css';
import './styles/CommissionComponents.css';

function App() {
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        // Simulate initial app loading
        const timer = setTimeout(() => {
            setIsLoading(false);
        }, 2000);

        return () => clearTimeout(timer);
    }, []);
    const PrivateRoute = ({ children, allowedRoles }) => {
        const token = localStorage.getItem('token');
        const user = JSON.parse(localStorage.getItem('user') || '{}');
        
        if (!token) {
            return <Navigate to="/auth" />;
        }
        
        if (allowedRoles && !allowedRoles.includes(user.role)) {
            return <Navigate to="/" />;
        }
        
        return children;
    };

    return (
        <>
            <Preloader isLoading={isLoading} />
            <Router>
                <div className="app">
                    <Header />
                    <main className="main-content">
                        <Routes>
                            <Route path="/" element={<Home />} />
                            <Route path="/auth" element={<AuthPage />} />
                            <Route path="/reset-password" element={<ResetPassword />} />
                            <Route path="/about" element={<About />} />
                            
                            <Route path="/voter/dashboard" element={
                                <PrivateRoute allowedRoles={['voter']}>
                                    <VoterDashboard />
                                </PrivateRoute>
                            } />
                            <Route path="/admin/dashboard" element={
                                <PrivateRoute allowedRoles={['admin']}>
                                    <AdminDashboard />
                                </PrivateRoute>
                            } />
                            
                            <Route path="/commission/dashboard" element={
                                <PrivateRoute allowedRoles={['commission']}>
                                    <CommissionDashboard />
                                </PrivateRoute>
                            } />
                        </Routes>
                    </main>
                    <Footer />
                </div>
            </Router>
        </>
    );
}

export default App;