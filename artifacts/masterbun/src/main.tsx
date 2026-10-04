const masterVideoBootstrap = document.createElement("script");
masterVideoBootstrap.src = `${import.meta.env.BASE_URL}js/master-video-bootstrap.js`;
masterVideoBootstrap.dataset.market = "ro";
document.head.appendChild(masterVideoBootstrap);

import { createRoot } from 'react-dom/client';

import App from './App';
import { ErrorBoundary } from '@/components/error-boundary';

import './index.css';

createRoot(document.getElementById('root')!, {
  // Keeps caught errors off reportError(), which would raise the dev overlay.
  onCaughtError: (error, errorInfo) => {
    console.error(error, errorInfo.componentStack);
  },
}).render(
  <ErrorBoundary>
    <App />
  </ErrorBoundary>,
);
