import React, { createContext, useEffect, useState } from 'react';
import { useNavigate } from "react-router-dom";
import { useCookies } from 'react-cookie';
import { useWebChat } from './WebChatProvider';

const DeviceAnalysisChatbot = () => {
  const { setInstance } = useWebChat();
  const [isLoaded, setIsLoaded] = useState(false);
  // const navigate = useNavigate();
  const [cookies, setCookie, removeCookie] = useCookies(['itopsChatSessionID']);

  useEffect(() => {
    if (!isLoaded) {
      window.watsonAssistantChatOptions = {
        integrationID: `${process.env.REACT_APP_WA_ITOPS_INTEGRATION_ID_INDONESIAN}`,
        region: `${process.env.REACT_APP_WA_ITOPS_REGION}`,
        serviceInstanceID: `${process.env.REACT_APP_WA_ITOPS_SERVICE_INSTANCE_ID}`,
        onLoad: webChatOnLoad,
        showRestartButton: true
      };

      const script = document.createElement("script");
      script.src = "https://web-chat.global.assistant.watson.appdomain.cloud/versions/latest/WatsonAssistantChatEntry.js";
      script.async = true;
      script.id = 'divWebChat'
      document.body.appendChild(script);
      setIsLoaded(true);
    }
  }, [isLoaded]);

  const receiveHandler = (event) => {
    console.log(event.data);

    const session_id = event.data.session_id;
    setCookie('itopsChatSessionID', session_id, { path: '/', maxAge: 3600 });
  };

  async function webChatOnLoad(instance, command) {
    setInstance(instance);
    console.log(instance.elements.getMessageInput())
    instance.on({
      type: 'userDefinedResponse',
      handler: (event, instance) => {
        console.log(event.data.message)
        console.log(event.data.message.user_defined)
        if (event.data.message.user_defined && event.data.message.user_defined.user_defined_link) {
          console.log(event.data.message.user_defined.user_defined_link)
          // window.location.href = event.data.message.user_defined.user_defined_link;
          // navigate(event.data.message.user_defined.user_defined_link);
        }
      },
    });

    instance.on({ type: 'receive', handler: receiveHandler });

    await instance.render();
  }

  return null;
};

export default DeviceAnalysisChatbot;