import React from 'react';
import ReactDOM from 'react-dom/client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'react-hot-toast';
import App from './App.jsx';
import './index.css';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: 1, staleTime: 30_000 },
    mutations: { retry: 0 },
  },
});

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <App />
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: '#111118',
            color: '#e8e8f0',
            border: '1px solid #1e1e2e',
            borderRadius: '10px',
            fontFamily: "'DM Sans', sans-serif",
            fontSize: '0.88rem',
          },
          success: { iconTheme: { primary: '#22c55e', secondary: '#111118' } },
          error: { iconTheme: { primary: '#ef4444', secondary: '#111118' } },
        }}
      />
    </QueryClientProvider>
  </React.StrictMode>
);
