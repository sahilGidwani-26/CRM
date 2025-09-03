import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './index.css';
import { Provider } from 'react-redux';
import reduxStore from './services/store';
import { AuthProvider } from './contexts/AuthContext';
import { Toaster } from 'react-hot-toast';

const rootElement = document.getElementById('root');

if (rootElement) {
  const root = createRoot(rootElement);
  root.render(
    <React.StrictMode>
      
      <Provider store={reduxStore}>
        <AuthProvider>
        <App />
        <Toaster position="top-right" />
        </AuthProvider>
      </Provider>
      
    </React.StrictMode>
  );
}