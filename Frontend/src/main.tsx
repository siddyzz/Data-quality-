import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter as Router } from 'react-router-dom';
import { PublicClientApplication } from '@azure/msal-browser';
import { MsalProvider } from '@azure/msal-react';
import App from './App';
import './css/style.css';
import './css/satoshi.css';
import "jsvectormap/dist/jsvectormap.css";

import 'flatpickr/dist/flatpickr.min.css';
import { Provider } from 'react-redux';
import { store } from './redux/store';
import msalConfig from './config.ts/authConfig';
import "./global.css";





const msalInstance = new PublicClientApplication(msalConfig);

ReactDOM.createRoot(document.getElementById('root') as HTMLElement).render(
  <React.StrictMode>
    <MsalProvider instance={msalInstance}>
      <Provider store={store}>
        <Router>
          <App />
        </Router>
      </Provider>
    </MsalProvider>
  </React.StrictMode>,
);