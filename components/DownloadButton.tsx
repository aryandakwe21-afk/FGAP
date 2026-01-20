
import React from 'react';

interface DownloadButtonProps {
  content: string; // The content to be downloaded
  filename: string; // The suggested filename (e.g., "idea.md")
  label?: string; // Button label, defaults to "Download"
  disabled?: boolean;
}

const DownloadButton: React.FC<DownloadButtonProps> = ({ content, filename, label = 'Download', disabled = false }) => {
  const handleDownload = () => {
    const blob = new Blob([content], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    React.createElement("button", {
      onClick: handleDownload,
      disabled: disabled,
      className: "inline-flex items-center px-6 py-3 bg-secondary text-white font-semibold rounded-md hover:bg-secondary/80 transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed shadow-xl focus:outline-none focus:ring-4 focus:ring-secondary active:scale-95 border-2 border-secondary-dark",
      "aria-label": `Download ${filename}`
    },
      React.createElement("svg", { xmlns: "http://www.w3.org/2000/svg", fill: "none", viewBox: "0 0 24 24", strokeWidth: 2, stroke: "currentColor", className: "w-5 h-5 mr-2" },
        React.createElement("path", { strokeLinecap: "round", strokeLinejoin: "round", d: "M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" })
      ),
      label
    )
  );
};

export default DownloadButton;