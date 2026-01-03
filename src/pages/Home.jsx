import React from 'react';
import { Link } from 'react-router-dom';
import '../styles/Home.css';

const Home = () => {
    return (
        <div className="home-page">
            {/* Hero Section */}
            <section className="hero-section">
                <div className="hero-content">
                    <h1 className="hero-title">Secure Online Voting System</h1>
                    <p className="hero-subtitle">
                        Transparent, Secure, and Efficient Digital Voting Platform for UET
                    </p>
                    <div className="hero-buttons">
                        <Link to="/auth" className="btn btn-primary btn-large">
                            Get Started
                        </Link>
                        <Link to="/auth" className="btn btn-secondary btn-large">
                            View Elections
                        </Link>
                    </div>
                </div>
            </section>

            {/* Features Section */}
            <section className="features-section">
                <h2 className="section-title">Why Choose Our System?</h2>
                <div className="features-grid">
                    <div className="feature-card">
                        <div className="feature-icon">🔒</div>
                        <h3>Secure Voting</h3>
                        <p>Advanced encryption and security measures to protect every vote.</p>
                    </div>
                    <div className="feature-card">
                        <div className="feature-icon">⚡</div>
                        <h3>Real-time Results</h3>
                        <p>Instant results with live updates after election period ends.</p>
                    </div>
                    <div className="feature-card">
                        <div className="feature-icon">👥</div>
                        <h3>Multi-role Access</h3>
                        <p>Separate portals for voters, admins, and election commission.</p>
                    </div>
                </div>
            </section>

            {/* How It Works */}
            <section className="how-it-works">
                <h2 className="section-title">How It Works</h2>
                <div className="steps">
                    <div className="step">
                        <div className="step-number">1</div>
                        <h3>Register</h3>
                        <p>Register with your CNIC and personal information</p>
                    </div>
                    <div className="step">
                        <div className="step-number">2</div>
                        <h3>Verify</h3>
                        <p>Get verified by the election commission</p>
                    </div>
                    <div className="step">
                        <div className="step-number">3</div>
                        <h3>Vote</h3>
                        <p>Cast your vote securely during election period</p>
                    </div>
                    <div className="step">
                        <div className="step-number">4</div>
                        <h3>Results</h3>
                        <p>View real-time results after voting ends</p>
                    </div>
                </div>
            </section>
        </div>
    );
};

export default Home;