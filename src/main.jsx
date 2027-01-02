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
