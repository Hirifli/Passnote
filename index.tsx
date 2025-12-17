
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error("Could not find root element to mount to");
}

const root = ReactDOM.createRoot(rootElement);
root.render(
  <React.StrictMode>
    <style>{`
      @keyframes fade-in {
        from { opacity: 0; }
        to { opacity: 1; }
      }
      @keyframes fade-in-down {
        from { opacity: 0; transform: translateY(-10px); }
        to { opacity: 1; transform: translateY(0); }
      }
      @keyframes star-burst {
        0% { transform: scale(1); }
        50% { transform: scale(1.3); }
        100% { transform: scale(1); }
      }
      .animate-fade-in {
        animation: fade-in 0.2s ease-out;
      }
      .animate-fade-in-down {
        animation: fade-in-down 0.2s ease-out;
      }
      .animate-star-burst {
        animation: star-burst 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
      }
      .toggle-checkbox:checked {
        right: 0;
        border-color: #2563eb;
      }
      .toggle-checkbox:checked + .toggle-label {
        background-color: #2563eb;
      }

      /* Custom Scrollbar - Optimized for Mobile Touch */
      .custom-scrollbar::-webkit-scrollbar {
        width: 10px; /* Widened from 6px to 10px for better touch target */
      }
      .custom-scrollbar::-webkit-scrollbar-track {
        background: transparent;
        /* 
           Adjusted margins to fit the tighter header layout
        */
        margin-top: 80px;
        margin-bottom: 100px;
      }
      .custom-scrollbar::-webkit-scrollbar-thumb {
        background-color: rgba(6, 182, 212, 0.5); /* Primary-500 with opacity */
        border-radius: 9999px;
        border: 2px solid transparent; /* Creates padding effect inside scrollbar */
        background-clip: content-box;
      }
      .custom-scrollbar::-webkit-scrollbar-thumb:hover {
        background-color: rgba(8, 145, 178, 0.8); /* Primary-600 */
      }
      /* Active state for scrolling */
      .custom-scrollbar::-webkit-scrollbar-thumb:active {
        background-color: #0891b2; 
        width: 12px;
      }
    `}</style>
    <App />
  </React.StrictMode>
);
