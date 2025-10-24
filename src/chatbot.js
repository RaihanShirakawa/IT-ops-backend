import React, { useEffect } from 'react';

const Chatbot = () => {
  useEffect(() => {
    if (typeof window !== 'undefined') {
        console.log("here is undefined")
      // Check if the Watson Assistant script is already loaded
      const existingScript = document.querySelector('script[src*="WatsonAssistantChatEntry.js"]');

      if (!existingScript) {
        console.log("script doesnt exists")
        // Script not found, create and append it
        window.watsonAssistantChatOptions = {
          integrationID: '0fa3b91b-4556-46ab-9a7e-01c2185139dd',
          region: 'us-south',
          serviceInstanceID: '8d7c3eef-1178-4877-a824-4ef6568a8a67',
          showRestartButton: true,
          onLoad: function(instance) { instance.render(); }
        };

        const scriptElement = document.createElement('script');
        scriptElement.src = `https://web-chat.global.assistant.watson.appdomain.cloud/versions/${window.watsonAssistantChatOptions.clientVersion || 'latest'}/WatsonAssistantChatEntry.js`;
        document.head.appendChild(scriptElement);

        // Clean up the script on component unmount
        return () => {
            console.log("Clean")
          document.head.removeChild(scriptElement);
        };
      } else {
        console.log("else called")
        // Update existing options
        window.watsonAssistantChatOptions.integrationID = '0fa3b91b-4556-46ab-9a7e-01c2185139dd';
        window.watsonAssistantChatOptions.serviceInstanceID = '8d7c3eef-1178-4877-a824-4ef6568a8a67';
        if (window.watsonAssistantChatOptions.onLoad) {
          window.watsonAssistantChatOptions.onLoad({ render: () => {} });
        }
      }
    }

    // Cleanup function to destroy the instance if needed
    return () => {
      if (typeof window !== 'undefined' && window.watsonAssistantChatOptions && window.watsonAssistantChatOptions.instance) {
        console.log("destroy")
        window.watsonAssistantChatOptions.instance.destroy();
      }
    };
  }, []);

  return null;
};

export default Chatbot;