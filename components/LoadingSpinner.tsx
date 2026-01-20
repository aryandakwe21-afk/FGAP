
import React from 'react';

const LoadingSpinner: React.FC = () => {
  return (
    React.createElement("div", { className: "flex justify-center items-center py-4" },
      React.createElement("div", { className: "animate-spin rounded-full h-8 w-8 border-b-2 border-primary" })
    )
  );
};

export default LoadingSpinner;