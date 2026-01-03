import React from 'react';
import '../styles/Home.css';

const About = () => {
    return (
        <div className="home-page">
            <section className="features-section">
                <h2 className="section-title">About UET Voting System</h2>
                <div className="features-grid">
                    <div className="feature-card">
                        <h3>Our Mission</h3>
                        <p>To provide a secure, transparent, and accessible online voting platform for the university community.</p>
                    </div>
                    <div className="feature-card">
                        <h3>What We Do</h3>
                        <p>We enable voters to register, verify their identity, and cast votes securely while providing administrators and the election commission with tools to manage elections.</p>
                    </div>
                    <div className="feature-card">
                        <h3>Contact & Support</h3>
                        <p>For support, reach out to voting@uet.edu.pk or visit the admin dashboard if you are an administrator.</p>
                    </div>
                </div>
            </section>
        </div>
    );
};

export default About;
