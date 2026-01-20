
import React from 'react';
import { BusinessStage } from '../types';
import { useNotification } from '../components/NotificationSystem';

interface BusinessStageSelectionProps {
  onStageSelect: (stage: string) => void;
  onBack: () => void;
}

const BusinessStageSelection: React.FC<BusinessStageSelectionProps> = ({ onStageSelect, onBack }) => {
  const { showNotification } = useNotification();

  const stages = [
    {
      id: BusinessStage.IDEA,
      title: "Dreaming",
      subtitle: "Ideation Phase",
      description: "I have a vision and want to validate the concept or find a strategic partner.",
      icon: "💡",
      color: "bg-amber-500",
      lightColor: "bg-amber-50 dark:bg-amber-900/10",
      accentColor: "text-amber-600",
    },
    {
      id: BusinessStage.MVP,
      title: "Building",
      subtitle: "Zero to One",
      description: "Constructing the MVP, seeking early traction, and handling first compliance hurdles.",
      icon: "🏗️",
      color: "bg-blue-500",
      lightColor: "bg-blue-50 dark:bg-blue-900/10",
      accentColor: "text-blue-600",
    },
    {
      id: BusinessStage.GROWTH,
      title: "Scaling",
      subtitle: "Market Expansion",
      description: "We have revenue and product-market fit. Now we need to fuel the engine.",
      icon: "🚀",
      color: "bg-emerald-500",
      lightColor: "bg-emerald-50 dark:bg-emerald-900/10",
      accentColor: "text-emerald-600",
    },
    {
      id: BusinessStage.ESTABLISHED,
      title: "Managing",
      subtitle: "Strategic Ops",
      description: "An established venture looking for board-level AI advisory and operational excellence.",
      icon: "🏢",
      color: "bg-purple-500",
      lightColor: "bg-purple-50 dark:bg-purple-900/10",
      accentColor: "text-purple-600",
    }
  ];

  const handleSelect = (stageId: string) => {
    onStageSelect(stageId);
    showNotification(`Stage synchronized. Preparing your workspace...`, 'success');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] dark:bg-dark-body-bg-start transition-colors duration-500">
      {/* Top Nav Area */}
      <div className="w-full max-w-5xl mx-auto px-6 pt-8">
        <button 
          onClick={onBack}
          className="group flex items-center px-4 py-2 rounded-full bg-white dark:bg-dark-card-bg border border-gray-100 dark:border-dark-gray-700 text-gray-400 hover:text-primary transition-all shadow-sm active:scale-95"
        >
          <svg className="w-5 h-5 mr-2 group-hover:-translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
            <path d="M15 19l-7-7 7-7" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          <span className="text-xs font-black uppercase tracking-widest">Login</span>
        </button>
      </div>

      <div className="flex-grow flex flex-col items-center justify-center px-6 py-12">
        <div className="max-w-3xl w-full text-center mb-16 space-y-4 animate-fadeIn">
          <div className="inline-flex items-center space-x-2 px-4 py-1.5 bg-primary/5 rounded-full border border-primary/10 mb-4">
            <span className="w-2 h-2 bg-primary rounded-full animate-pulse"></span>
            <span className="text-[0.65rem] font-black text-primary uppercase tracking-[0.2em]">Step 2: Mission Alignment</span>
          </div>
          <h1 className="text-5xl md:text-6xl font-black text-text-primary dark:text-dark-text-primary tracking-tighter leading-none">
            Where is your venture <span className="text-primary">headed?</span>
          </h1>
          <p className="text-lg text-text-secondary dark:text-dark-text-secondary font-medium max-w-xl mx-auto opacity-80 leading-relaxed">
            Select your current phase so the Guru can deploy the right strategic tools for your specific challenges.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-5xl w-full animate-slideUp">
          {stages.map((stage) => (
            <button
              key={stage.id}
              onClick={() => handleSelect(stage.id)}
              className="group relative flex flex-col p-10 rounded-[3rem] bg-white dark:bg-dark-card-bg border-2 border-transparent hover:border-primary/20 hover:shadow-[0_30px_60px_-15px_rgba(10,104,205,0.12)] transition-all duration-500 text-left active:scale-[0.98] outline-none overflow-hidden shadow-sm"
            >
              {/* Background Accent */}
              <div className={`absolute top-0 right-0 w-32 h-32 ${stage.lightColor} rounded-full -mr-16 -mt-16 blur-2xl opacity-0 group-hover:opacity-100 transition-opacity`}></div>
              
              <div className="relative z-10 flex flex-col h-full">
                <div className="flex justify-between items-start mb-10">
                  <div className={`w-16 h-16 ${stage.color} rounded-2xl flex items-center justify-center text-4xl shadow-lg transform group-hover:rotate-3 transition-transform duration-500`}>
                    {stage.icon}
                  </div>
                  <div className="flex flex-col items-end">
                    <span className={`text-[0.6rem] font-black uppercase tracking-[0.2em] mb-1 ${stage.accentColor}`}>
                      {stage.subtitle}
                    </span>
                    <div className="w-8 h-1 bg-gray-100 dark:bg-dark-gray-800 rounded-full"></div>
                  </div>
                </div>

                <h3 className="text-3xl font-black text-text-primary dark:text-dark-text-primary mb-3 tracking-tight group-hover:text-primary transition-colors">
                  {stage.title}
                </h3>
                <p className="text-text-secondary dark:text-dark-text-secondary font-medium leading-relaxed opacity-70 mb-8 flex-grow">
                  {stage.description}
                </p>

                <div className="flex items-center text-[0.65rem] font-black uppercase tracking-[0.2em] text-gray-300 group-hover:text-primary transition-colors pt-6 border-t border-gray-50 dark:border-dark-gray-800">
                  Initialize Phase
                  <svg className="w-4 h-4 ml-2 transform group-hover:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                    <path d="M13 5l7 7-7 7M5 12h14" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </div>
              </div>
            </button>
          ))}
        </div>

        <div className="mt-20 text-center opacity-40">
          <p className="text-[0.65rem] font-black text-gray-400 uppercase tracking-[0.4em]">
            Founders Guru India &copy; 2026 • Board-Level Intelligence
          </p>
        </div>
      </div>
    </div>
  );
};

export default BusinessStageSelection;
