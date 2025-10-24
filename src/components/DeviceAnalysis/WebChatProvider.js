import React, { createContext, useState, useContext } from 'react';

const WebChatContext = createContext();

export const useWebChat = () => {
  return useContext(WebChatContext);
};

export const WebChatProvider = ({ children }) => {
  const [instance, setInstance] = useState(null);

  return (
    <WebChatContext.Provider value={{ instance, setInstance }}>
      {children}
    </WebChatContext.Provider>
  );
};