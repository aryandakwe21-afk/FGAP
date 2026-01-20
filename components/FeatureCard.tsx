import React from 'react';

interface FeatureCardProps {
  title: string;
  children: React.ReactNode;
}

const FeatureCard: React.FC<FeatureCardProps> = ({ title, children }) => {
  // Defensive function to ensure a value is a string or stringified object
  const ensureString = (value: any): string => {
    if (typeof value === 'object' && value !== null) {
      return JSON.stringify(value);
    }
    return String(value || ''); // Ensure it's a string, even if null/undefined
  };

  return (
    React.createElement("div", { 
      className: "bg-card-bg p-6 rounded-lg shadow-md mb-8 border border-gray-100 dark:bg-dark-card-bg dark:border-dark-gray-700 dark:text-dark-text-primary transition-all duration-300" 
    },
      React.createElement("h2", { 
        className: "text-2xl font-bold mb-6 text-text-primary dark:text-dark-text-primary border-b border-gray-100 pb-4 dark:border-dark-gray-700" 
      }, ensureString(title)),
      
      React.createElement("div", null,
        children
      )
    )
  );
};

export default FeatureCard;