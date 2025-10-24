import React from 'react';
import { useState } from 'react';
import Logo from '../../assets/Bank-Mega.png';
import Profile from '../../assets/profile.png';
import { ReactComponent as HamburgerNav } from '../../assets/hamburger-nav.svg';
import './analysis-navbar.css';
import Modal from '../ImpactAnalysis/Modal';

function AnalysisNavbar({ title }) {

    const [isModalVisible, setIsModalVisible] = useState(false);

    const toggleModal = () => {
        setIsModalVisible(!isModalVisible);
    };

    return (
        <div className='navbar-content' style={{
            display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingRight: '5rem', position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            zIndex: 1000, backgroundColor: '#fff',
            paddingRight: '5rem'
        }}>
            <div style={{ marginLeft: '2rem', marginRight: '3rem' }}>
                <img src={Logo} alt="Logo" style={{ width: 100, height: 'auto' }} />
            </div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '1.5rem' }}>
                <h3 className='user-text'>{title}</h3>
                <img src={Profile} alt="Profile" style={{ width: 70, height: 'auto' }} />
            </div>
        </div>
    );
}

export default AnalysisNavbar;