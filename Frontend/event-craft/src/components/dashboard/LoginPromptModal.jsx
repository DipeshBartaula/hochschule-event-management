import React from 'react';
import { FaUser, FaSignInAlt } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';

const LoginPromptModal = ({ onClose }) => {
    const navigate = useNavigate();

    const handleLogin = () => {
        navigate('/login');
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-8 flex flex-col items-center animate-fadeIn cursor-default" onClick={(e) => e.stopPropagation()}>

                {/* Icon Circle */}
                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-6 text-gray-700">
                    <FaUser size={28} />
                </div>

                {/* Title */}
                <h2 className="text-2xl font-bold text-gray-900 mb-3 text-center">Account Required</h2>

                {/* Description */}
                <p className="text-center text-gray-600 mb-8 leading-relaxed">
                    You need to log in or sign up to join this event. Joining allows you to receive updates and connect with organizers.
                </p>

                {/* Buttons */}
                <div className="w-full flex flex-col gap-3">
                    <button
                        onClick={handleLogin}
                        className="w-full bg-black hover:bg-gray-800 text-white font-bold py-3 px-6 rounded-lg transition-colors flex items-center justify-center gap-2"
                    >
                        <FaSignInAlt /> Log In / Sign Up
                    </button>

                    <button
                        onClick={onClose}
                        className="w-full bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 font-bold py-3 px-6 rounded-lg transition-colors"
                    >
                        Cancel
                    </button>
                </div>
            </div>
        </div>
    );
};

export default LoginPromptModal;
