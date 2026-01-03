import React from 'react';
import '../styles/Preloader.css';

const Preloader = ({ isLoading = true }) => {
    if (!isLoading) return null;

    return (
        <div className="preloader-container">
            <div className="preloader-content">
                {/* Animated Ballot Box */}
                <div className="ballot-box-wrapper">
                    <svg
                        className="ballot-box-svg"
                        viewBox="0 0 100 100"
                        xmlns="http://www.w3.org/2000/svg"
                    >
                        {/* Ballot Box */}
                        <g className="ballot-box">
                            <rect
                                x="25"
                                y="35"
                                width="50"
                                height="50"
                                rx="4"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                            />
                            <rect
                                x="35"
                                y="20"
                                width="30"
                                height="15"
                                rx="2"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                            />
                            {/* Slot */}
                            <rect
                                x="42"
                                y="22"
                                width="16"
                                height="8"
                                fill="currentColor"
                                opacity="0.3"
                            />
                        </g>

                        {/* Animated Voting Paper */}
                        <g className="voting-paper">
                            <rect
                                x="50"
                                y="15"
                                width="12"
                                height="25"
                                fill="currentColor"
                                opacity="0.8"
                                rx="1"
                            />
                            {/* Checkmark on paper */}
                            <path
                                d="M 54 22 L 56 24 L 60 20"
                                stroke="white"
                                strokeWidth="1.5"
                                fill="none"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            />
                        </g>
                    </svg>
                </div>

                {/* Loading Text */}
                <h2 className="preloader-text">
                    Loading
                    <span className="dot dot-1">.</span>
                    <span className="dot dot-2">.</span>
                    <span className="dot dot-3">.</span>
                </h2>

                {/* Loading Progress Bar */}
                <div className="progress-bar-container">
                    <div className="progress-bar-fill"></div>
                </div>

                {/* Tagline */}
                <p className="preloader-tagline">Preparing Your Voting Experience</p>
            </div>
        </div>
    );
};

export default Preloader;
