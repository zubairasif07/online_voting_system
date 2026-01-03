import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import '../styles/Header.css';

const Header = () => {
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const navigate = useNavigate();
    const isLoggedIn = localStorage.getItem('token');

    const handleLogout = () => {
        localStorage.clear();
        navigate('/');
        window.location.reload();
    };

    return (
        <header className="header">
            <div className="header-container">
                <div className="logo-section">
                    <div className="logo">
                        <span className="logo-icon">🗳️</span>
                        <h1 className="logo-text">UET VOTING SYSTEM</h1>
                    </div>
                </div>

                <nav className={`nav-menu ${isMenuOpen ? 'active' : ''}`}>
                    <ul className="nav-list">
                        {!isLoggedIn ? (
                            <>
                                <li className="nav-item">
                                    <Link to="/auth" className="nav-link">Registration</Link>
                                </li>
                                <li className="nav-item">
                                    <Link to="/auth" className="nav-link">Login</Link>
                                </li>
                            </>
                        ) : (
                            <li className="nav-item">
                                <button onClick={handleLogout} className="logout-btn">
                                    Logout
                                </button>
                            </li>
                        )}
                    </ul>
                </nav>

                <button 
                    className="menu-toggle" 
                    onClick={() => setIsMenuOpen(!isMenuOpen)}
                >
                    <span className="bar"></span>
                    <span className="bar"></span>
                    <span className="bar"></span>
                </button>
            </div>
        </header>
    );
};

export default Header;