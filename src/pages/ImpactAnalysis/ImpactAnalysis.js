import '../../App.css';
import React, { useEffect, useState, useLayoutEffect } from 'react';
import '../../fonts.css'; 
import AnalysisNavbar from '../../components/Navbar/AnalysisNavbar';
import AnalysisPage from './AnalysisPage';

function ImpactAnalysis() {
    return (
        <>
            <AnalysisNavbar />
            <AnalysisPage />
        </>
    );
}

export default ImpactAnalysis;