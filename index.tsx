
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App'; // ADDED: Import App component
import { NotificationProvider } from './components/NotificationSystem';

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error("Could not find root element to mount to");
}

const root = ReactDOM.createRoot(rootElement);

// The NotificationProvider internally handles rendering the NotificationSystem
root.render(
  React.createElement(React.StrictMode, null,
    React.createElement(NotificationProvider, null,
      React.createElement(App, null)
    )
  )
);
