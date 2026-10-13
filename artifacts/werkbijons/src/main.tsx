import { installMemberParityPreview } from "../../../scripts/public-member-parity/install-preview";
installMemberParityPreview("werkbijons.eu");
import categoryCatalogue from './data/category-catalog.nl.json';
if (categoryCatalogue.parents.length >= 195) {
  document.documentElement.dataset.approvedFullNlCatalogue = "true";
}

const categoryCatalogueBootstrap = document.createElement("script");
categoryCatalogueBootstrap.src = `${import.meta.env.BASE_URL}php/category-extension/catalogue.js?v=country-list-20261006`;
categoryCatalogueBootstrap.dataset.approvedCategoryList = "true";
document.head.appendChild(categoryCatalogueBootstrap);

const masterVideoBootstrap = document.createElement("script");
masterVideoBootstrap.src = `${import.meta.env.BASE_URL}js/master-video-bootstrap.js`;
masterVideoBootstrap.dataset.market = "nl";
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
