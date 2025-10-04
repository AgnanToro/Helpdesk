import React, { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './AppComponent';
import '../css/app.css';

const rootElement = document.getElementById('app');
if (rootElement) {  
  createRoot(rootElement).render(
    <StrictMode>
      <App />
    </StrictMode>
  );
}