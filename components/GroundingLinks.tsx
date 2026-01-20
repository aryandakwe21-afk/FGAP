
import React from 'react';
// import { GroundingLink } from '../types'; // Fix: Commented out type import

interface GroundingLinksProps {
  links: any[]; // Fix: Changed type to any[]
}

const GroundingLinks: React.FC<GroundingLinksProps> = ({ links }) => {
  if (!links || links.length === 0) {
    return null;
  }

  // Defensive function to ensure a value is a string or stringified object
  const ensureString = (value: any): string => {
    if (typeof value === 'object' && value !== null) {
      return JSON.stringify(value);
    }
    return String(value || ''); // Ensure it's a string, even if null/undefined
  };

  return (
    React.createElement("div", { className: "mt-4 p-4 bg-primary-light rounded-md border border-blue-200 dark:bg-dark-primary-light dark:border-blue-700" },
      React.createElement("h3", { className: "text-lg font-semibold text-text-primary dark:text-dark-text-primary mb-2" }, "Sources:"),
      React.createElement("ul", { className: "list-disc list-inside text-sm text-text-muted dark:text-dark-text-muted" },
        links.map((link: any, index) => ( // Fix: Changed link type to any
          React.createElement("li", { key: index, className: "mb-1" },
            React.createElement("a", {
              href: ensureString(link.uri), // Defensive check for href
              target: "_blank",
              rel: "noopener noreferrer",
              className: "text-primary hover:underline"
            },
              ensureString(link.title || link.uri) // Defensive check for displayed text
            )
          )
        ))
      )
    )
  );
};

export default GroundingLinks;