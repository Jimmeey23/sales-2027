import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
const PublicOffersBoard = React.lazy(() => import('./pages/PublicOffersBoard'));
// /offers-board/<key> is the shared read-only board: it skips the sign-in screen entirely.
const shareKey = window.location.pathname.match(/^\/offers-board\/([A-Za-z0-9_-]{16,})\/?$/)?.[1];
import './styles/index.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    {shareKey ? (
      <React.Suspense fallback={null}>
        <PublicOffersBoard shareKey={shareKey} />
      </React.Suspense>
    ) : (
      <BrowserRouter>
        <App />
      </BrowserRouter>
    )}
  </React.StrictMode>,
);
