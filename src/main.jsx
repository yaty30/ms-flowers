import { BrowserRouter } from 'react-router-dom';
import './i18n';
import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import { CartProvider } from '@/context/CartContext';
import { Toaster } from '@/components/ui/sonner';
import App from './App';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <CartProvider>
      <BrowserRouter basename={import.meta.env.BASE_URL}>
        <App />
      </BrowserRouter>
      <Toaster />
    </CartProvider>
  </React.StrictMode>,
);
