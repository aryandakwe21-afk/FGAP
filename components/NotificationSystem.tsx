
import React, { createContext, useContext, useState, useCallback, ReactNode, useEffect, useMemo } from 'react';
import { NotificationItem, NotificationType } from '../types';

// Create a context for notifications
const NotificationContext = createContext<{
  showNotification: (message: string, type: NotificationType, duration?: number) => void;
} | undefined>(undefined);

// Custom hook to use notifications
export const useNotification = () => {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotification must be used within a NotificationProvider');
  }
  return context;
};

interface NotificationProviderProps {
  children: ReactNode;
}

// Notification Provider Component
export const NotificationProvider: React.FC<NotificationProviderProps> = ({ children }) => {
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);

  const generateHumorousMessage = useCallback((originalMessage: string, type: NotificationType): string => {
    let prefix = '';
    let suffix = '';

    switch (type) {
      case 'success':
        prefix = 'Nailed it, boss! Another win for the books! 🚀 ';
        suffix = '';
        break;
      case 'error':
        prefix = 'Oopsie! Looks like the AI gremlins are at it again. ';
        suffix = ' 🤖';
        break;
      case 'warning':
        prefix = 'Hold your horses, founder! Something\'s a little off. ';
        suffix = ' 🧐';
        break;
      case 'info':
        prefix = 'Psst! Just a friendly ping from your Guru. ';
        suffix = ' ✨';
        break;
      default:
        break;
    }

    // Combine prefix, original message, and suffix.
    // Ensure the original message is used and not replaced entirely unless it's empty.
    const finalMessage = originalMessage ? `${prefix}${originalMessage}${suffix}` : `${prefix.trim()}${suffix}`;
    return finalMessage.trim();
  }, []);

  const showNotification = useCallback((message: string, type: NotificationType, duration: number = 5000) => {
    const id = Date.now().toString();
    const humorousMessage = generateHumorousMessage(message, type);
    const newNotification: NotificationItem = {
      id,
      message: humorousMessage,
      type,
      duration,
    };
    setNotifications((prev) => [...prev, newNotification]);
  }, [generateHumorousMessage]);

  const removeNotification = useCallback((id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  }, []);

  const contextValue = useMemo(() => ({ showNotification }), [showNotification]);

  return (
    React.createElement(NotificationContext.Provider, { value: contextValue },
      children,
      // Fix: Renamed NotificationSystemComponent to NotificationSystem and exported it
      React.createElement(NotificationSystem, { notifications: notifications, removeNotification: removeNotification })
    )
  );
};

interface NotificationSystemProps { // Fix: Renamed interface for consistency
  notifications: NotificationItem[];
  removeNotification: (id: string) => void;
}

// Fix: Renamed NotificationSystemComponent to NotificationSystem and exported it
export const NotificationSystem: React.FC<NotificationSystemProps> = ({ notifications, removeNotification }) => {
  useEffect(() => {
    if (notifications.length > 0) {
      const timer = setTimeout(() => {
        const oldestNotification = notifications[0];
        removeNotification(oldestNotification.id);
      }, notifications[0].duration);
      return () => clearTimeout(timer);
    }
  }, [notifications, removeNotification]);

  return (
    React.createElement("div", { className: "fixed bottom-5 right-5 z-[100] space-y-3 max-w-xs w-full" },
      notifications.map((notification) => (
        React.createElement("div", {
          key: notification.id,
          className: `relative flex items-center p-4 rounded-xl shadow-lg border-l-4 transition-all duration-300 ease-out transform translate-x-0 opacity-100 ${
            notification.type === 'success' ? 'bg-green-50 border-green-500 text-green-800 dark:bg-green-900/20 dark:border-green-600 dark:text-green-200' :
            notification.type === 'error' ? 'bg-red-50 border-red-500 text-red-800 dark:bg-red-900/20 dark:border-red-600 dark:text-red-200' :
            notification.type === 'warning' ? 'bg-orange-50 border-orange-500 text-orange-800 dark:bg-orange-900/20 dark:border-orange-600 dark:text-orange-200' :
            'bg-blue-50 border-blue-500 text-blue-800 dark:bg-blue-900/20 dark:border-blue-600 dark:text-blue-200'
          }`,
          role: "status",
          "aria-live": "polite",
          "aria-atomic": "true"
        },
          React.createElement("div", { className: "flex-shrink-0" },
            notification.type === 'success' && React.createElement("svg", { className: "w-6 h-6", fill: "currentColor", viewBox: "0 0 20 20" }, React.createElement("path", { fillRule: "evenodd", d: "M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z", clipRule: "evenodd" })),
            notification.type === 'error' && React.createElement("svg", { className: "w-6 h-6", fill: "currentColor", viewBox: "0 0 20 20" }, React.createElement("path", { fillRule: "evenodd", d: "M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z", clipRule: "evenodd" })),
            notification.type === 'warning' && React.createElement("svg", { className: "w-6 h-6", fill: "currentColor", viewBox: "0 0 20 20" }, React.createElement("path", { fillRule: "evenodd", d: "M8.257 3.099c.76-.79 2.01-.79 2.77 0l7.243 7.549a2 2 0 01-1.383 3.402H2.4a2 2 0 01-1.383-3.402l7.243-7.549zM10 9a1 1 0 011 1v2a1 1 0 11-2 0v-2a1 1 0 011-1zm0 4a1 1 10011 1v.01a1 1 0 11-2 0V14a1 1 0 011-1z", clipRule: "evenodd" })),
            notification.type === 'info' && React.createElement("svg", { className: "w-6 h-6", fill: "currentColor", viewBox: "0 0 20 20" }, React.createElement("path", { fillRule: "evenodd", d: "M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0V7a1 1 0 112 0V6zm0 2a1 1 0 00-1 1v3a1 1 0 002 0V9a1 1 0 00-1-1z", clipRule: "evenodd" }))
          ),
          React.createElement("div", { className: "ml-3 text-sm font-medium flex-grow" }, notification.message),
          React.createElement("button", {
            onClick: () => removeNotification(notification.id),
            className: "ml-4 p-1 rounded-full text-current opacity-70 hover:opacity-100 transition-opacity focus:outline-none focus:ring-2 focus:ring-current",
            "aria-label": "Close notification"
          },
            React.createElement("svg", { className: "w-4 h-4", fill: "currentColor", viewBox: "0 0 20 20" }, React.createElement("path", { fillRule: "evenodd", d: "M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z", clipRule: "evenodd" }))
          )
        )
      ))
    )
  );
};