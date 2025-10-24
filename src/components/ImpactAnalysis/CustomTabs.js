import React, { useState, useEffect } from 'react';
import './_custom-tabs.scss';

function CustomTabs({ labels, activeTab, onTabChange }) {
    const [localActiveTab, setLocalActiveTab] = useState(activeTab);

    useEffect(() => {
        // Sync local active tab with external state
        setLocalActiveTab(activeTab);
    }, [activeTab]);

    const handleTabClick = (index) => {
        if (index !== localActiveTab) {
            setLocalActiveTab(index);
            onTabChange(index); // Notify parent component about tab change
        }
    };

    return (
        <div className="custom-tabs">
            <div className="tab-headers">
                {labels.map((label, index) => (
                    <div
                        key={index}
                        className={`tab-header ${localActiveTab === index ? 'active' : ''}`}
                        onClick={() => handleTabClick(index)}
                    >
                        {label}
                    </div>
                ))}
            </div>
        </div>
    );
}

export default CustomTabs;