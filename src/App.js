import React from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import Homepage from './components/ImpactAnalysis/Homepage';
import ImpactAnalysis from './pages/ImpactAnalysis/ImpactAnalysis';
import Step3 from './pages/ImpactAnalysis/Step3';
import DeviceAnalysis from './pages/DeviceAnalysis/DeviceAnalysis';
import DeviceDetail from './pages/DeviceDetail/DeviceDetail';
import DeviceAnalysisChatbot from './components/DeviceAnalysis/DeviceAnalysisChatbot';
import { WebChatProvider } from './components/DeviceAnalysis/WebChatProvider';
import TopologyArchitecture from './pages/TopologyArchitecture/TopologyArchitecture';

function App() {
  const RenderDeviceAnalysisChatbotConditional = () => {
    const location = useLocation();
  
    // Define routes where you want to display the chat widget
    const chatRoutes = ['/device-analysis', '/device-detail'];
  
    // Conditionally render Watson chat only for specific routes
    return chatRoutes.includes(location.pathname) ? <DeviceAnalysisChatbot /> : null;
  };

  return (
    <WebChatProvider> {/* Wrap everything with WebChatProvider */}
      <Router>
        <RenderDeviceAnalysisChatbotConditional />
        <Routes>
          {/* Chatbot and Impact Analysis - POT 1 */}
          <Route path="/" element={<Homepage />} />
          <Route path="/impact-analysis" element={<ImpactAnalysis />} />
          
          {/* Device Analysis, Topology - POT 2 */}
          <Route path="/device-analysis" element={<DeviceAnalysis />} />
          <Route path="/device-detail" element={<DeviceDetail />} />
          <Route path="/topology" element={<TopologyArchitecture />} />
          
        </Routes>
      </Router>
    </WebChatProvider>
  );
}

export default App;