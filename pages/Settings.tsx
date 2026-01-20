import React, { useState, useCallback, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import FeatureCard from '../components/FeatureCard';
// Fix: Use AdvisorVoiceAlias and ThemeName for types
// import { AdvisorVoiceAlias, ADVISOR_VOICES, ThemeName, THEME_OPTIONS } from '../types'; // Fix: Commented out type imports
import { ADVISOR_VOICES, THEME_OPTIONS } from '../types'; // Fix: Only import objects
import { speakText } from '../services/geminiService';
import { useNotification } from '../components/NotificationSystem'; // NEW: useNotification hook

interface SettingsProps {
  currentLanguage: string;
  onLanguageChange: (lang: string) => void;
  selectedAdvisorVoice: any; // Fix: Changed type to any
  onAdvisorVoiceChange: (voice: any) => void; // Fix: Changed type to any
  // NEW: Theme props
  currentTheme: any; // Fix: Changed type to any
  onThemeChange: (theme: any) => void; // Fix: Changed type to any
}

const Settings: React.FC<SettingsProps> = ({ 
  currentLanguage, 
  onLanguageChange,
  selectedAdvisorVoice,
  onAdvisorVoiceChange,
  currentTheme, // NEW: Destructure theme props
  onThemeChange, // NEW: Destructure theme props
}) => {
  const [testVoiceLoading, setTestVoiceLoading] = useState(false);
  const audioRef = useRef<AudioBufferSourceNode | null>(null);
  const { showNotification } = useNotification(); // NEW: useNotification hook

  // Defensive function to ensure a value is a string or stringified object
  const ensureString = (value: any): string => {
    if (typeof value === 'object' && value !== null) {
      return JSON.stringify(value);
    }
    return String(value || ''); // Ensure it's a string, even if null/undefined
  };

  const handleLanguageRadioChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    onLanguageChange(e.target.value);
  }, [onLanguageChange]);

  const handleAdvisorVoiceRadioChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    onAdvisorVoiceChange(e.target.value as any); // Fix: Cast to any
  }, [onAdvisorVoiceChange]);

  // NEW: Theme radio button handler
  const handleThemeRadioChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    onThemeChange(e.target.value as any); // Fix: Cast to any
  }, [onThemeChange]);

  const handleTestVoice = useCallback(async () => {
    if (audioRef.current) {
      audioRef.current.stop();
      audioRef.current = null;
    }
    setTestVoiceLoading(true);
    try {
      const audioBuffer = await speakText("Hello, this is a test of my voice.", selectedAdvisorVoice);
      if (audioBuffer) {
        // Fix: Use standard AudioContext directly with fallback and explicit casting for webkitAudioContext
        const ctx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
        const source = ctx.createBufferSource();
        source.buffer = audioBuffer;
        source.connect(ctx.destination);
        source.onended = () => setTestVoiceLoading(false);
        audioRef.current = source;
        source.start();
      } else {
        setTestVoiceLoading(false);
      }
    } /* Fix: Catch block variable `error` is implicitly `any` - this is acceptable for direct browser loading. */
      catch (error: any) { // Explicitly define type as any to avoid implicit any error in TS strict mode
      console.error("Failed to play test voice:", error);
      setTestVoiceLoading(false);
      showNotification('Test voice failed. Please check your API key and network.', 'error'); // NEW: Show error notification
    }
  }, [selectedAdvisorVoice, showNotification]);

  return (
    React.createElement(FeatureCard, { title: "Application Settings" }, // Corrected children placement
      React.createElement(React.Fragment, null,
        React.createElement(Link, { // Reintroduced "Back to Home" button
          to: "/",
          className: "inline-flex items-center px-4 py-2 rounded-md transition-colors duration-200 bg-card-bg border border-gray-300 shadow-sm text-text-secondary hover:bg-gray-50 hover:border-gray-400 hover:text-primary focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-card-bg dark:bg-dark-card-bg dark:border-dark-gray-600 dark:text-dark-text-secondary dark:hover:bg-dark-gray-700 mb-4",
          "aria-label": "Back to Home"
        },
          React.createElement("svg", { xmlns: "http://www.w3.org/2000/svg", fill: "none", viewBox: "0 0 24 24", strokeWidth: 2.5, stroke: "currentColor", className: "w-5 h-5 mr-1" },
            React.createElement("path", { strokeLinecap: "round", strokeLinejoin: "round", d: "M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" })
          ),
          "Back to Home"
        ),
        React.createElement("div", { className: "space-y-8 p-6 bg-card-bg rounded-2xl shadow-sm border border-gray-100 dark:bg-dark-card-bg dark:border-dark-gray-700" },
          React.createElement("div", { className: "pb-4 border-b border-gray-100 dark:border-dark-gray-700" },
            React.createElement("h3", { className: "text-xl font-bold text-text-primary dark:text-dark-text-primary mb-4" }, "Language"),
            React.createElement("p", { className: "text-text-secondary text-sm mb-4 dark:text-dark-text-secondary" }, "Select your preferred language for the application interface."),
            React.createElement("div", { className: "space-y-3" },
              React.createElement("label", { className: "flex items-center cursor-pointer" },
                React.createElement("input", {
                  type: "radio",
                  name: "language",
                  value: "en",
                  checked: currentLanguage === 'en',
                  onChange: handleLanguageRadioChange,
                  className: "form-radio h-5 w-5 text-primary focus:ring-primary border-gray-300 transition-colors dark:border-dark-gray-600"
                }),
                React.createElement("span", { className: "ml-3 text-text-primary font-medium dark:text-dark-text-primary" }, "English")
              ),
              React.createElement("label", { className: "flex items-center cursor-pointer" },
                React.createElement("input", {
                  type: "radio",
                  name: "language",
                  value: "mr",
                  checked: currentLanguage === 'mr',
                  onChange: handleLanguageRadioChange,
                  className: "form-radio h-5 w-5 text-primary focus:ring-primary border-gray-300 transition-colors dark:border-dark-gray-600"
                }),
                React.createElement("span", { className: "ml-3 text-text-primary font-medium dark:text-dark-text-primary" }, "मराठी (Marathi)")
              ),
              React.createElement("label", { className: "flex items-center cursor-pointer" },
                React.createElement("input", {
                  type: "radio",
                  name: "language",
                  value: "hi",
                  checked: currentLanguage === 'hi',
                  onChange: handleLanguageRadioChange,
                  className: "form-radio h-5 w-5 text-primary focus:ring-primary border-gray-300 transition-colors dark:border-dark-gray-600"
                }),
                React.createElement("span", { className: "ml-3 text-text-primary font-medium dark:text-dark-text-primary" }, "हिन्दी (Hindi)")
              )
            ),
            React.createElement("p", { className: "text-[0.85rem] text-text-muted mt-4 italic dark:text-dark-text-muted" },
              "(Note: Actual content translation is not yet implemented, but this sets your preference.)"
            )
          ),

          React.createElement("div", { className: "pb-4 border-b border-gray-100 dark:border-dark-gray-700" },
            React.createElement("h3", { className: "text-xl font-bold text-text-primary dark:text-dark-text-primary mb-4" }, "AI Advisor Voice"),
            React.createElement("p", { className: "text-text-secondary text-sm mb-4 dark:text-dark-text-secondary" }, "Choose the voice for your AI Business Advisor."),
            React.createElement("div", { className: "space-y-3" },
              ADVISOR_VOICES.map((voiceOption) => (
                React.createElement("label", { key: voiceOption.alias, className: "flex items-center cursor-pointer" },
                  React.createElement("input", {
                    type: "radio",
                    name: "advisorVoice",
                    value: voiceOption.alias,
                    checked: selectedAdvisorVoice === voiceOption.alias,
                    onChange: handleAdvisorVoiceRadioChange,
                    className: "form-radio h-5 w-5 text-primary focus:ring-primary border-gray-300 transition-colors dark:border-dark-gray-600"
                  }),
                  React.createElement("span", { className: "ml-3 text-text-primary font-medium dark:text-dark-text-primary" }, ensureString(voiceOption.label))
                )
              ))
            ),
            React.createElement("button", {
              onClick: handleTestVoice,
              disabled: testVoiceLoading,
              className: "mt-6 px-5 py-2 bg-primary text-white font-semibold rounded-lg hover:bg-primary-dark transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed shadow-md focus:outline-none focus:ring-2 focus:ring-primary active:scale-95"
            },
              testVoiceLoading ? 'Playing...' : 'Test Voice'
            )
          ),

          React.createElement("div", null,
            React.createElement("h3", { className: "text-xl font-bold text-text-primary dark:text-dark-text-primary mb-4" }, "Theme"),
            React.createElement("p", { className: "text-text-secondary text-sm mb-4 dark:text-dark-text-secondary" },
              "Select your preferred visual theme for the application."
            ),
            React.createElement("div", { className: "space-y-3 mt-4" },
              THEME_OPTIONS.map((themeOption) => (
                React.createElement("label", { key: themeOption.name, className: "flex items-center cursor-pointer" },
                  React.createElement("input", {
                    type: "radio",
                    name: "theme",
                    value: themeOption.name,
                    checked: currentTheme === themeOption.name,
                    onChange: handleThemeRadioChange,
                    className: "form-radio h-5 w-5 text-primary focus:ring-primary border-gray-300 transition-colors dark:border-dark-gray-600"
                  }),
                  React.createElement("span", { className: "ml-3 text-text-primary font-medium dark:text-dark-text-primary" }, ensureString(themeOption.label))
                )
              ))
            )
          )
        )
      )
    )
  );
};

export default Settings;