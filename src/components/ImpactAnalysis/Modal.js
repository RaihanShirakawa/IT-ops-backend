import React from 'react';
import './modal.css'; // Import the CSS file for styling
import { ReactComponent as Cancel } from '../../assets/cancel.svg';
import ID from '../../assets/indonesia-flag.png';
import EN from '../../assets/uk-flag.png';
import CN from '../../assets/china-flag.png';

const Modal = ({ isVisible, onClose, onLanguageChange }) => {
    if (!isVisible) return null; // Don't render the modal if it's not visible

    return (
        <div className="modal-overlay">
            <div className="modal-content" style={{ color: 'white' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingBottom: '1.5rem' }}>
                    <h2>Quick Shortcut</h2>
                    <Cancel
                        onClick={onClose}
                        style={{ cursor: 'pointer' }}
                    />
                </div>
                <div>
                    <a href="/" className='modal-text' style={{ textDecoration: 'none', color: 'inherit' }}>
                        <h3 className='modal-text' style={{ margin: 0}}>Livin Chatbot - Web Version</h3>
                    </a>
                    <hr></hr>
                    <a href="/impact-analysis" className='modal-text' style={{ textDecoration: 'none', color: 'inherit' }}>
                        <h3 className='modal-text' style={{ margin: 0 }}>Popcorn - Impact Analysis</h3>
                    </a>
                    <hr></hr>
                    <div>
                        <h3 className='modal-text' style={{ margin: 0 }}>Change Assistant Language</h3>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '1rem', marginRight: '10rem' }}>
                            <div
                                onClick={() => onLanguageChange("5cf1f7ff-56c9-44f3-9acf-e3d6dc844535")} 
                                style={{ cursor: 'pointer' }}
                            >
                                <img src={ID} alt="Logo" style={{ width: 50, height: 'auto' }} />
                            </div>
                            <div
                                onClick={() => onLanguageChange("2cba1eeb-2081-4e52-b14d-a2d71564b407")} 
                                style={{ cursor: 'pointer' }}
                            >
                                <img src={EN} alt="Logo" style={{ width: 50, height: 'auto' }} />
                            </div>
                            <div
                                onClick={() => onLanguageChange("7e06c651-bd9a-4d7c-8319-db899dab9397")} 
                                style={{ cursor: 'pointer' }}
                            >
                                <img src={CN} alt="Logo" style={{ width: 50, height: 'auto' }} />
                            </div>
                        </div>
                    </div>
                    <hr></hr>
                    <div
                        onClick={() => onLanguageChange("11e20108-278f-47f8-9c5a-24e98f7fe364")}
                        style={{ cursor: 'pointer' }}
                    >
                        <h3 className='modal-text' style={{ margin: 0 }}>Product RAG</h3>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Modal;