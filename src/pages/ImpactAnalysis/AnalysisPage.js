import React, { useState, useEffect } from 'react';
import Step1 from '../../pages/ImpactAnalysis/Step1';
import Step2 from '../../pages/ImpactAnalysis/Step2';
import Step3 from '../../pages/ImpactAnalysis/Step3';
import { Tabs, TabList, Tab, TabPanels, TabPanel } from '@carbon/react';

function AnalysisPage() {
    const [activeTab, setActiveTab] = useState(0); // 0 for "External Regulation", 1 for "Internal Policy", 2 for "Impact"
    const [fileUploaded, setFileUploaded] = useState(false);

    const tabLabels = [
        'External Regulation',
        'Internal Policy',
        'Impact Analysis'
    ];

    const handleTabChange = (index) => {
        setActiveTab(index);
    };

    const handleFileUpload = (uploaded) => {
        setFileUploaded(uploaded);
    };

    useEffect(() => {
        let isMounted = true;
        console.log("isMounted " + isMounted)
        const scriptElement = document.createElement('script');

        if (isMounted) {
            window.watsonAssistantChatOptions = {
                integrationID: "e9425de8-9b5f-459f-b3c4-645132387a90",
                region: "us-south",
                serviceInstanceID: "8d7c3eef-1178-4877-a824-4ef6568a8a67",
                showRestartButton: true,
                onLoad: function (instance) {
                    instance.render();
                }
            };

            scriptElement.src = `https://web-chat.global.assistant.watson.appdomain.cloud/versions/${window.watsonAssistantChatOptions.clientVersion || 'latest'}/WatsonAssistantChatEntry.js`;
            scriptElement.async = true;
            document.head.appendChild(scriptElement);
        }

        return () => {
            isMounted = false;
            document.head.removeChild(scriptElement);
        };
    }, []);

    return (
        <div style={{ marginTop: '6.4rem' }}>
            <div className='banner-container'>
                <div style={{
                    position: 'absolute',
                    top: '40%',
                    left: '5rem',
                    transform: 'translateY(-50%)',
                }}>
                    <h3 className='grey-text' style={{ marginBottom: 0 }}>Internal Portal</h3>
                    <h2 className='title-text' style={{ marginTop: 0 }}>For Audit & Compliance <span style={{ display: 'block' }}>Purpose</span></h2>
                </div>
            </div>

            <div style={{ marginTop: '3rem', marginBottom: '3rem', alignContent: 'center' }}>
                <Tabs>
                    <TabList aria-label="Impact Analysis Tabs">
                        <Tab>External Regulation</Tab>
                        <Tab>Internal Regulation</Tab>
                        <Tab>Impact Analysis</Tab>
                    </TabList>
                    <TabPanels>
                        <TabPanel>
                            <Step1 />
                        </TabPanel>
                        <TabPanel>
                            <Step2 />
                        </TabPanel>
                        <TabPanel>
                            <Step3 />
                        </TabPanel>
                    </TabPanels>
                </Tabs>
            </div>
        </div>
    );
}

export default AnalysisPage;