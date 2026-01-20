
import React, { useState, useMemo, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import LoadingSpinner from '../components/LoadingSpinner';
import DownloadButton from '../components/DownloadButton';
import { GoogleGenAI } from '@google/genai';
import { useNotification } from '../components/NotificationSystem';
import { BusinessStage } from '../types';

interface MarketingGeniusProps {
  organizationProfile: any | null;
}

const MarketingGenius: React.FC<MarketingGeniusProps> = ({ organizationProfile }) => {
  const currentStage = localStorage.getItem('foundersGuru_businessStage') || BusinessStage.IDEA;
  const isBuildingStage = currentStage === BusinessStage.MVP || currentStage === BusinessStage.IDEA;
  
  const [activeTab, setActiveTab] = useState<'early-wins' | 'generator'>('early-wins');
  const [isLoading, setIsLoading] = useState(false);
  const [strategyOutput, setStrategyOutput] = useState<string | null>(null);
  const [selectedGoal, setSelectedGoal] = useState<string>(isBuildingStage ? 'Get First 100 Users' : 'Scalable Acquisition');
  const [isRecording, setIsRecording] = useState<boolean>(false);
  
  const { showNotification } = useNotification();
  const recognitionRef = useRef<any>(null);
  const industry = organizationProfile?.industry || 'Startup';
  const orgName = organizationProfile?.name || 'Your Venture';

  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = true;
      recognitionRef.current.interimResults = true;
      recognitionRef.current.lang = 'en-IN';

      recognitionRef.current.onresult = (event: any) => {
        let transcript = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          transcript += event.results[i][0].transcript;
        }
        setSelectedGoal(transcript);
      };
      recognitionRef.current.onend = () => setIsRecording(false);
      recognitionRef.current.onerror = () => setIsRecording(false);
    }
  }, []);

  const toggleRecording = () => {
    if (isRecording) {
      recognitionRef.current?.stop();
      setIsRecording(false);
    } else {
      if (!recognitionRef.current) {
        showNotification("Speech recognition is not supported in this browser.", "error");
        return;
      }
      try {
        recognitionRef.current.start();
        setIsRecording(true);
      } catch (err) {
        console.error("STT error:", err);
      }
    }
  };

  // Limited, high-impact options for Building Stage
  const buildingStageTactics = [
    {
      title: "Founder's LinkedIn",
      icon: "✍️",
      desc: "Share your building journey publicly to build a trust-based waiting list.",
      action: "Post 3x weekly about the 'Why' behind your venture.",
      cost: "Zero"
    },
    {
      title: "Community Seeding",
      icon: "💬",
      desc: "Find your users where they hang out (Reddit, Discord, WhatsApp groups).",
      action: "Add value 5x for every 1x you promote your product.",
      cost: "Zero"
    },
    {
      title: "Cold Outreach",
      icon: "📧",
      desc: "Direct messages to your ideal customer profile for feedback and early sales.",
      action: "Send 10 personalized, non-spammy messages daily.",
      cost: "Zero"
    },
    {
      title: "Google My Business",
      icon: "📍",
      desc: "Essential for any physical or local service business to be found.",
      action: "Verified profile + 5 initial customer reviews.",
      cost: "Zero"
    }
  ];

  const handleGeneratePlan = async () => {
    if (isRecording) {
      recognitionRef.current?.stop();
      setIsRecording(false);
    }
    setIsLoading(true);
    setStrategyOutput(null);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
      const prompt = isBuildingStage 
        ? `Act as a growth hacker for an early-stage Indian startup. 
           Startup: ${orgName} (${industry}). 
           Goal: ${selectedGoal}. 
           Phase: Zero-to-One (Building/MVP).
           Budget: Bootstrapped / Very Low.
           Provide a dead-simple, 3-step marketing execution plan focused on getting immediate traction. 
           Format: 1. The Channel, 2. The Creative Hook, 3. The Daily Action. 
           Use very simple, founder-friendly language.`
        : `Act as a CMO for a scaling Indian startup. 
           Startup: ${orgName} (${industry}). 
           Goal: ${selectedGoal}. 
           Phase: Growth/Scaling.
           Provide a comprehensive multi-channel growth playbook.
           Focus on CAC/LTV, channel optimization, and team requirements.`;

      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt,
        config: { temperature: 0.7 }
      });

      setStrategyOutput(response.text || '');
      showNotification("Growth blueprint ready!", "success");
    } catch (error: any) {
      showNotification("Failed: " + error.message, "error");
    } finally {
      setIsLoading(false);
    }
  };

  const formatOutput = (text: string) => {
    return text
      .replace(/^# (.*$)/gm, '<h1 class="text-2xl font-black text-blue-700 mt-6 mb-3">$1</h1>')
      .replace(/^## (.*$)/gm, '<h2 class="text-lg font-bold text-blue-600 mt-4 mb-2">$2</h2>')
      .replace(/\*\*(.*?)\*\*/g, '<strong class="text-blue-800">$1</strong>')
      .replace(/\n/g, '<br/>');
  };

  return (
    <div className="space-y-8 pb-32 animate-fadeIn max-w-4xl mx-auto">
      <Link to="/" className="inline-flex items-center text-blue-600 font-bold hover:underline mb-2 group">
        <svg className="w-5 h-5 mr-2 group-hover:-translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M15 19l-7-7 7-7" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round"/></svg>
        Back to Dashboard
      </Link>

      {/* Simplified Hero */}
      <div className="bg-gradient-to-br from-blue-600 to-indigo-700 p-10 rounded-[3rem] text-white shadow-2xl relative overflow-hidden">
        <div className="relative z-10 space-y-2">
          <div className="flex items-center space-x-4">
            <span className="text-4xl">📢</span>
            <h1 className="text-4xl font-black tracking-tight">
              {isBuildingStage ? 'Zero-to-One Growth' : 'Growth Scaling Lab'}
            </h1>
          </div>
          <p className="text-lg font-medium opacity-90">
            {isBuildingStage 
              ? "Simple, high-impact tactics to get your first 100 users." 
              : "Advanced strategies to scale your customer base nationwide."}
          </p>
        </div>
      </div>

      {/* Focused Tabs */}
      <div className="flex bg-gray-100 p-1.5 rounded-2xl w-full sm:w-fit dark:bg-dark-gray-800 shadow-inner">
        <button 
          onClick={() => setActiveTab('early-wins')}
          className={`flex-1 sm:flex-none px-8 py-3 rounded-xl font-black text-sm transition-all ${activeTab === 'early-wins' ? 'bg-white shadow-md text-blue-600 dark:bg-dark-card-bg' : 'text-gray-500 hover:text-gray-700'}`}
        >
          {isBuildingStage ? 'Foundational Wins' : 'Market Playbook'}
        </button>
        <button 
          onClick={() => setActiveTab('generator')}
          className={`flex-1 sm:flex-none px-8 py-3 rounded-xl font-black text-sm transition-all ${activeTab === 'generator' ? 'bg-white shadow-md text-blue-600 dark:bg-dark-card-bg' : 'text-gray-500 hover:text-gray-700'}`}
        >
          AI Strategy Lab
        </button>
      </div>

      {activeTab === 'early-wins' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-slideUp">
          {buildingStageTactics.map((t, idx) => (
            <div key={idx} className="bg-white p-8 rounded-[2.5rem] border border-gray-100 shadow-sm flex flex-col hover:shadow-xl transition-all dark:bg-dark-card-bg dark:border-dark-gray-700">
              <div className="flex items-center justify-between mb-6">
                <div className="w-14 h-14 bg-blue-50 rounded-2xl flex items-center justify-center text-3xl dark:bg-blue-900/20">
                  {t.icon}
                </div>
                <span className="px-3 py-1 bg-emerald-50 text-emerald-600 text-[0.6rem] font-black uppercase tracking-widest rounded-full">
                  Cost: {t.cost}
                </span>
              </div>
              <h3 className="text-xl font-black mb-2">{t.title}</h3>
              <p className="text-sm text-text-secondary dark:text-dark-text-secondary font-medium mb-6 flex-grow">{t.desc}</p>
              <div className="pt-6 border-t border-gray-50 dark:border-dark-gray-700">
                <span className="text-[0.65rem] font-black uppercase tracking-widest text-blue-600 block mb-2">Immediate Action:</span>
                <p className="text-sm font-bold text-text-primary dark:text-dark-text-primary leading-tight">{t.action}</p>
              </div>
            </div>
          ))}
          
          {/* Helpful Tip Box */}
          <div className="md:col-span-2 bg-blue-50/50 p-8 rounded-[2.5rem] border-2 border-dashed border-blue-200 dark:bg-blue-900/10 dark:border-blue-800">
            <h4 className="text-blue-800 dark:text-blue-300 font-black text-lg mb-2">Building-Stage Philosophy 💡</h4>
            <p className="text-blue-700/80 dark:text-blue-400 font-medium text-sm leading-relaxed">
              In the building stage, focus on <strong>unscalable acts</strong>. Talk to users individually. 
              Mass marketing (like expensive ads) often masks a lack of Product-Market Fit. 
              Get your first 10-100 users through direct, personal outreach.
            </p>
          </div>
        </div>
      ) : (
        <div className="bg-white p-10 rounded-[3.5rem] shadow-xl border border-gray-50 dark:bg-dark-card-bg dark:border-dark-gray-700 animate-slideUp">
          <div className="space-y-8">
            <div className="space-y-4">
              <h3 className="text-2xl font-black tracking-tight">Set your strategic goal:</h3>
              <div className="flex flex-wrap gap-2">
                {(isBuildingStage 
                  ? ['Get First 100 Users', 'Build Waiting List', 'Validate Pricing', 'Get User Feedback'] 
                  : ['Scale Revenue', 'Acquire at Scale', 'Build Brand Authority', 'Retention Engine']
                ).map(goal => (
                  <button 
                    key={goal}
                    onClick={() => setSelectedGoal(goal)}
                    className={`px-6 py-3 rounded-xl font-black text-sm transition-all border-2 ${selectedGoal === goal ? 'bg-blue-600 border-blue-600 text-white shadow-lg' : 'bg-gray-50 border-gray-100 text-gray-400 hover:border-blue-200'}`}
                  >
                    {goal}
                  </button>
                ))}
              </div>
              <div className="relative group">
                <input 
                  type="text" 
                  value={selectedGoal} 
                  onChange={(e) => setSelectedGoal(e.target.value)} 
                  placeholder={isRecording ? "I'm listening..." : "Or type your own specific goal..."}
                  className="w-full p-4 bg-gray-50 rounded-2xl border-2 border-transparent focus:border-blue-600 outline-none text-sm font-bold dark:bg-dark-gray-800 pr-14"
                />
                <button 
                  type="button" 
                  onClick={toggleRecording}
                  className={`absolute right-3 top-2 p-2 rounded-xl transition-all ${isRecording ? 'bg-red-500 text-white animate-pulse' : 'bg-white text-gray-400 hover:text-blue-600'}`}
                >
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3z"/><path d="M17 11c0 2.76-2.24 5-5 5s-5-2.24-5-5H5c0 3.53 2.61 6.43 6 6.92V21h2v-3.08c3.39-.49 6-3.39 6-6.92h-2z"/></svg>
                </button>
              </div>
            </div>

            <button 
              onClick={handleGeneratePlan}
              disabled={isLoading || !selectedGoal.trim()}
              className="w-full py-5 bg-blue-600 text-white font-black rounded-2xl hover:bg-blue-700 shadow-xl text-xl transition-all active:scale-95 disabled:opacity-50 flex items-center justify-center space-x-3"
            >
              {isLoading ? (
                <>
                  <div className="w-5 h-5 border-3 border-white border-t-transparent rounded-full animate-spin"></div>
                  <span>Synthesizing Strategy...</span>
                </>
              ) : (
                <span>Generate Strategy Artifact</span>
              )}
            </button>

            {strategyOutput && (
              <div className="mt-8 p-10 bg-gray-50 rounded-[3rem] border border-gray-100 shadow-inner dark:bg-dark-gray-900/20 dark:border-dark-gray-800">
                <div className="flex items-center justify-between mb-8 pb-4 border-b border-gray-200 dark:border-dark-gray-700">
                  <h4 className="text-xl font-black text-blue-600 uppercase tracking-tighter">Your Traction Blueprint</h4>
                  <DownloadButton content={strategyOutput} filename="traction-plan.md" label="Save Plan" />
                </div>
                <div 
                  className="prose prose-blue max-w-none text-text-primary dark:text-dark-text-primary font-medium leading-relaxed text-lg"
                  dangerouslySetInnerHTML={{ __html: formatOutput(strategyOutput) }}
                />
              </div>
            )}
          </div>
        </div>
      )}
      
      {/* Footer Insight */}
      <div className="text-center pt-8 border-t border-gray-100 dark:border-dark-gray-800">
        <p className="text-gray-400 font-bold text-sm italic">
          "Don't optimize for scale until you've optimized for love. Make 10 users love you first."
        </p>
      </div>
    </div>
  );
};

export default MarketingGenius;
