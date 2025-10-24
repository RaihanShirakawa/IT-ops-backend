import React from 'react';
import './_footer.scss';
import logo from './img/image.png';
import googleplay from './img/google play 1.svg';
import applestore from './img/apple store 1.svg';

const Footer = () => {
    return (
        <footer className="footer" style={{ display: 'flex', justifyContent: 'space-between', marginTop: '3rem' }}>
            <div className='foot-left' style={{ width: '21.5rem' }}>
                <p className='footer-title' style={{ width: '9rem' }}>Contact us:</p>
                <img src={logo} alt="Mandiri Logo" className="footer-image" />
                <p className='alt-footer-text'>Kantor Pusat Bank Mandiri</p>
                <p className='address'>Jl. Mayjen Sutoyo No.76, RW.11, Cililitan, Kec. Kramat jati, Kota Jakarta Timur, Daerah Khusus Ibukota Jakarta 13640</p>
                <p className='copyright'>Hak Cipta © 2024 Bank Mandiri</p>
            </div>
            <div className='foot-right'>
                <p className='footer-title'>Find us on:</p>
                <img src={applestore} alt='App Store' className='store' />
                <img src={googleplay} alt='Google Play' className='store' />
            </div>
        </footer>
    );
};

export default Footer;