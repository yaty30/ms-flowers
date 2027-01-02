import { BrowserRouter } from 'react-router-dom';
import './i18n';
import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import { DevScenarioProvider } from '@/context/DevScenarioContext';
import { CartProvider } from '@/context/CartContext';
import { Toaster } from '@/components/ui/sonner';
import ErrorBoundary from '@/components/ErrorBoundary';
import App from './App';

if (typeof document !== 'undefined') {
  document.addEventListener('dragstart', (event) => {
    if (event.target instanceof HTMLImageElement) {
      event.preventDefault();
    }
  });
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ErrorBoundary>
      <DevScenarioProvider>
        <CartProvider>
          <BrowserRouter basename={import.meta.env.BASE_URL}>
            <App />
          </BrowserRouter>
          <Toaster />
        </CartProvider>
      </DevScenarioProvider>
    </ErrorBoundary>
  </React.StrictMode>,
);
