import React from 'react';
import { Link } from 'react-router-dom';
import '../styles/Footer.css';

const Footer = () => {
    return (
        <footer className="footer">
            <div className="footer-container">
                <div className="footer-section">
                    <h3 className="footer-title">UET Voting System</h3>
                    <p className="footer-description">
                        A secure and transparent online voting platform for University of Engineering and Technology.
                    </p>
                </div>
                
                <div className="footer-section">
                    <h4 className="footer-heading">Quick Links</h4>
                    <ul className="footer-links">
                        <li><Link to="/">Home</Link></li>
                        <li><Link to="/auth">Register</Link></li>
                        <li><Link to="/auth">Login</Link></li>
                        <li><Link to="/about">About Us</Link></li>
                    </ul>
                </div>
                
                <div className="footer-section">
                    <h4 className="footer-heading">Contact Us</h4>
                    <ul className="footer-contact">
                        <li>📍 University of Engineering & Technology</li>
                        <li>📞 +92 42 111 555 666</li>
                        <li>✉️ voting@uet.edu.pk</li>
                    </ul>
                </div>
            </div>
            
            <div className="footer-bottom">
                <p>&copy; {new Date().getFullYear()} UET Voting System. All rights reserved.</p>
                <p>Designed with ❤️ for transparent elections</p>
            </div>
        </footer>
    );
};

export default Footer;