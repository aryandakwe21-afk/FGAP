

import React, { useState } from 'react';

interface LanguageSelectionPageProps {
  currentLanguage: string;
  onLanguageSelectionComplete: (lang: string) => void;
  onBack: () => void;
}

const LanguageSelectionPage: React.FC<LanguageSelectionPageProps> = ({ currentLanguage, onLanguageSelectionComplete, onBack }) => {
  const [selectedLanguage, setSelectedLanguage] = useState(currentLanguage);

  const handleLanguageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSelectedLanguage(e.target.value);
  };

  const handleContinue = () => {
    onLanguageSelectionComplete(selectedLanguage);
  };

  return (
    React.createElement("div", { className: "flex flex-col items-center justify-center min-h-screen px-4 bg-gradient-to-b from-blue-50/50 to-white dark:from-dark-body-bg-start dark:to-dark-body-bg-end" },
      React.createElement("div", { className: "bg-card-bg p-8 md:p-10 rounded-[2rem] shadow-[0_20px_50px_rgba(0,0,0,0.08)] max-w-[26rem] w-full border border-gray-50 dark:bg-dark-card-bg dark:border-dark-gray-700" },
        React.createElement("h1", { className: "text-[1.75rem] font-extrabold text-text-primary mb-6 text-left dark:text-dark-text-primary" },
          "Select Your Language"
        ),
        React.createElement("button", {
          onClick: onBack,
          className: "inline-flex items-center px-4 py-2 rounded-lg border border-gray-200 text-text-secondary hover:bg-gray-50 transition-colors mb-8 text-sm font-medium dark:border-dark-gray-600 dark:text-dark-text-secondary dark:hover:bg-dark-gray-700",
          "aria-label": "Back to Login"
        },
          React.createElement("svg", { xmlns: "http://www.w3.org/2000/svg", fill: "none", viewBox: "0 0 24 24", strokeWidth: 2, stroke: "currentColor", className: "w-4 h-4 mr-2" },
            React.createElement("path", { strokeLinecap: "round", strokeLinejoin: "round", d: "M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" })
          ),
          "Back to Login"
        ),
        React.createElement("p", { className: "text-text-secondary text-[1rem] leading-relaxed mb-8 dark:text-dark-text-secondary" },
          "Please choose your preferred language to continue."
        ),
        React.createElement("div", { className: "space-y-5 mb-8" },
          React.createElement("label", { className: "flex items-center group cursor-pointer" },
            React.createElement("div", { className: "relative flex items-center" },
              React.createElement("input", {
                type: "radio",
                name: "language",
                value: "en",
                checked: selectedLanguage === 'en',
                onChange: handleLanguageChange,
                className: "peer h-6 w-6 cursor-pointer appearance-none rounded-full border-2 border-gray-300 checked:border-primary transition-all dark:border-dark-gray-600"
              }),
              React.createElement("div", { className: "absolute left-1/2 top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary opacity-0 peer-checked:opacity-100 transition-opacity" })
            ),
            React.createElement("span", { className: "ml-4 text-[1.1rem] text-text-primary font-medium dark:text-dark-text-primary" }, "English")
          ),
          React.createElement("label", { className: "flex items-center group cursor-pointer" },
            React.createElement("div", { className: "relative flex items-center" },
              React.createElement("input", {
                type: "radio",
                name: "language",
                value: "mr",
                checked: selectedLanguage === 'mr',
                onChange: handleLanguageChange,
                className: "peer h-6 w-6 cursor-pointer appearance-none rounded-full border-2 border-gray-300 checked:border-primary transition-all dark:border-dark-gray-600"
              }),
              React.createElement("div", { className: "absolute left-1/2 top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary opacity-0 peer-checked:opacity-100 transition-opacity" })
            ),
            React.createElement("span", { className: "ml-4 text-[1.1rem] text-text-primary font-medium dark:text-dark-text-primary" }, "\u092E\u0930\u093E\u0920\u0940")
          ),
          React.createElement("label", { className: "flex items-center group cursor-pointer" },
            React.createElement("div", { className: "relative flex items-center" },
              React.createElement("input", {
                type: "radio",
                name: "language",
                value: "hi",
                checked: selectedLanguage === 'hi',
                onChange: handleLanguageChange,
                className: "peer h-6 w-6 cursor-pointer appearance-none rounded-full border-2 border-gray-300 checked:border-primary transition-all dark:border-dark-gray-600"
              }),
              React.createElement("div", { className: "absolute left-1/2 top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary opacity-0 peer-checked:opacity-100 transition-opacity" })
            ),
            React.createElement("span", { className: "ml-4 text-[1.1rem] text-text-primary font-medium dark:text-dark-text-primary" }, "\u0939\u093F\u0928\u094D\u0926\u0940")
          )
        ),
        React.createElement("p", { className: "text-[0.85rem] text-text-muted leading-relaxed mb-10 italic dark:text-dark-text-muted" },
          "(Note: Actual content translation is not yet implemented, but this sets your preference.)"
        ),
        React.createElement("button", {
          onClick: handleContinue,
          className: "w-full py-4 px-6 bg-[#1A73E8] text-white rounded-[0.75rem] shadow-lg shadow-blue-100 hover:bg-blue-700 transition-all duration-200 active:scale-[0.98] font-bold text-lg",
          "aria-label": "Continue"
        },
          "Continue"
        )
      ),
      React.createElement("div", { className: "mt-12 text-center text-text-secondary space-y-2 dark:text-dark-text-secondary" },
        React.createElement("p", { className: "text-sm font-medium" }, "\u00A9 2026 Founders Guru. All rights reserved."),
        React.createElement("p", { className: "text-sm" }, "Empowering the next generation of founders.")
      )
    )
  );
};

export default LanguageSelectionPage;