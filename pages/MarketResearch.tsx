import React, { useState, useCallback, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import LoadingSpinner from '../components/LoadingSpinner';
import GroundingLinks from '../components/GroundingLinks';
import FeedbackButtons from '../components/FeedbackButtons';
import DownloadButton from '../components/DownloadButton';
import { marketResearch } from '../services/geminiService';
import { useNotification } from '../components/NotificationSystem';

interface MarketResearchProps {
  organizationProfile: any | null;
}

const MarketResearch: React.FC<MarketResearchProps> = ({ organizationProfile }) => {
  const [query, setQuery] = useState<string>('');
  const [response, setResponse] = useState<string>('');
  const [links, setLinks] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<'liked' | 'disliked' | null>(null);
  const [isRecording, setIsRecording] = useState<boolean>(false);
  const { showNotification } = useNotification();
  const recognitionRef = useRef<any>(null);

  const industry = organizationProfile?.industry || 'Startup';
  const locationName = organizationProfile?.cityTown || 'India';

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
        setQuery(prev => prev + (prev ? ' ' : '') + transcript);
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

  const handleSubmit = useCallback(async (e?: React.FormEvent, overrideQuery?: string) => {
    if (e) e.preventDefault();
    const activeQuery = overrideQuery || query;
    if (!activeQuery.trim()) {
      showNotification('Please define what local resources you are scouting for.', 'warning');
      return;
    }

    if (isRecording) {
      recognitionRef.current?.stop();
      setIsRecording(false);
    }

    setIsLoading(true);
    setError(null);
    setResponse('');
    setLinks([]);
    setFeedback(null);

    try {
      // Force useMaps to true as we are focusing only on Local Resources
      const result = await marketResearch(activeQuery, true, organizationProfile);
      setResponse(result.text);
      setLinks(result.links);
      showNotification('Local infrastructure mapped!', 'success');
    } catch (err) {
      setError((err as Error).message);
      showNotification((err as Error).message, 'error');
    } finally {
      setIsLoading(false);
    }
  }, [query, organizationProfile, showNotification, isRecording]);

  const handleQuickDiscover = (topic: string) => {
    setQuery(topic);
    handleSubmit(undefined, topic);
  };

  const ensureString = (value: any): string => {
    if (typeof value === 'object' && value !== null) return JSON.stringify(value);
    return String(value || '');
  };

  const quickDiscoveries = [
    { label: "Nearby Competitors", icon: "🏢", query: `Physical competitors and offices for ${industry} near ${locationName}` },
    { label: "Coworking & Hubs", icon: "📍", query: `Startup hubs and coworking spaces for entrepreneurs in ${locationName}` },
    { label: "Regional Support", icon: "🏛️", query: `Local government startup assistance offices and MSME centers in ${locationName}` },
    { label: "Vendor Ecosystem", icon: "🤝", query: `Potential physical partners, raw material suppliers, and vendors for ${industry} in ${locationName}` },
  ];

  return (
    <div className="space-y-8 pb-24">
      <Link to="/" className="inline-flex items-center text-[#10B981] font-bold hover:underline mb-2 group">
        <svg className="w-5 h-5 mr-2 group-hover:-translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}><path d="M15 19l-7-7 7-7" strokeLinecap="round" strokeLinejoin="round"/></svg>
        Back to Dashboard
      </Link>

      {/* Premium Header Section */}
      <div className="bg-[#10B981] p-10 rounded-[3rem] text-white shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-white/10 rounded-full -mr-40 -mt-40 blur-3xl animate-pulse"></div>
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-8">
          <div className="space-y-3">
            <div className="flex items-center space-x-4">
              <span className="p-3 bg-white/20 backdrop-blur-md rounded-2xl text-4xl shadow-xl">📍</span>
              <h1 className="text-4xl font-black tracking-tight">Local Resource Scout</h1>
            </div>
            <p className="text-lg opacity-95 font-medium max-w-xl">
              Locating the physical infrastructure, hubs, and regional partners to ground your 
              <span className="underline font-bold mx-2 decoration-emerald-200 decoration-2">{industry}</span> 
              venture in {locationName}.
            </p>
          </div>
          
          <div className="bg-white/10 backdrop-blur-xl p-5 rounded-[2rem] border border-white/20 flex flex-col items-center shadow-inner">
            <div className="text-[0.6rem] font-black uppercase tracking-[0.2em] mb-2 opacity-70 text-center text-emerald-100">Engine Status</div>
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-emerald-300 rounded-full animate-ping"></div>
              <span className="text-sm font-black uppercase">Hyper-Local Map Active</span>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Search Controls Side */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-card-bg p-8 rounded-[2.5rem] border border-gray-100 shadow-xl dark:bg-dark-card-bg dark:border-dark-gray-800">
            <h3 className="text-xl font-black mb-8 flex items-center text-text-primary dark:text-dark-text-primary">
              <span className="mr-3">🧭</span> Resource Target
            </h3>
            
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <label className="text-[0.65rem] font-black uppercase tracking-widest text-gray-400 block ml-2">Define Scout Parameter</label>
                <div className="relative">
                  <textarea
                    rows={4}
                    className="w-full p-6 bg-gray-50 border-2 border-transparent focus:border-[#10B981] focus:bg-white outline-none text-text-primary dark:bg-dark-gray-800 dark:border-dark-gray-700 dark:text-dark-text-primary font-bold text-sm rounded-[1.5rem] shadow-inner resize-none pr-14 transition-all"
                    placeholder={isRecording ? "Listening..." : "e.g. 'Startup incubators and local networking groups in South Delhi'"}
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    disabled={isLoading}
                  />
                  <button 
                    type="button" 
                    onClick={toggleRecording}
                    className={`absolute right-4 top-4 p-3 rounded-xl transition-all shadow-md active:scale-90 ${isRecording ? 'bg-red-500 text-white animate-pulse' : 'bg-white text-gray-400 hover:text-emerald-500 border border-gray-100'}`}
                    title="Speak your search"
                  >
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3z"/><path d="M17 11c0 2.76-2.24 5-5 5s-5-2.24-5-5H5c0 3.53 2.61 6.43 6 6.92V21h2v-3.08c3.39-.49 6-3.39 6-6.92h-2z"/></svg>
                  </button>
                </div>
              </div>
              <button 
                type="submit" 
                disabled={isLoading} 
                className="w-full py-5 bg-[#10B981] text-white font-black rounded-2xl hover:bg-emerald-700 transition-all shadow-xl shadow-emerald-200/40 active:scale-95 text-lg flex items-center justify-center space-x-3"
              >
                {isLoading ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                    <span>Mapping...</span>
                  </>
                ) : (
                  <span>Launch Scout</span>
                )}
              </button>
            </form>

            <div className="mt-10 pt-10 border-t border-gray-100 dark:border-dark-gray-800 space-y-6">
              <h4 className="text-[0.65rem] font-black uppercase tracking-widest text-gray-400 ml-2">Quick Regional Targets</h4>
              <div className="grid grid-cols-1 gap-3">
                {quickDiscoveries.map((item, idx) => (
                  <button 
                    key={idx}
                    onClick={() => handleQuickDiscover(item.query)}
                    className="flex items-center space-x-4 p-4 rounded-2xl border border-gray-50 bg-gray-50/30 hover:border-emerald-200 hover:bg-emerald-50/50 transition-all dark:bg-dark-gray-900/40 dark:border-dark-gray-800 text-left group"
                  >
                    <span className="text-2xl group-hover:scale-110 transition-transform">{item.icon}</span>
                    <span className="text-sm font-black text-text-primary dark:text-dark-text-primary">{item.label}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Discovery Results Area */}
        <div className="lg:col-span-8">
          {isLoading ? (
            <div className="h-[600px] flex flex-col items-center justify-center bg-white rounded-[3.5rem] border-4 border-dashed border-emerald-100 dark:bg-dark-card-bg dark:border-dark-gray-800 shadow-sm">
              <div className="relative">
                <div className="w-32 h-32 bg-emerald-50 rounded-full animate-ping blur-xl"></div>
                <div className="absolute inset-0 flex items-center justify-center">
                  <LoadingSpinner />
                </div>
              </div>
              <p className="mt-8 text-emerald-600 font-black text-2xl animate-pulse uppercase tracking-[0.3em]">Intercepting Map Data...</p>
              <p className="text-emerald-600/60 font-bold mt-2 uppercase text-[0.6rem] tracking-[0.2em]">Querying Regional Service Points</p>
            </div>
          ) : response ? (
            <div className="bg-card-bg rounded-[4rem] border-2 border-gray-50 shadow-2xl overflow-hidden dark:bg-dark-card-bg dark:border-dark-gray-800 animate-slideUp">
              <div className="p-10 md:p-16">
                <div className="flex flex-col md:flex-row md:items-center justify-between mb-12 pb-8 border-b border-gray-50 dark:border-dark-gray-700 gap-8">
                  <div className="space-y-1">
                    <span className="text-[0.65rem] font-black uppercase tracking-[0.3em] text-emerald-500">Institutional Report</span>
                    <h3 className="text-4xl font-black text-text-primary dark:text-dark-text-primary tracking-tight">Regional Mapping</h3>
                  </div>
                  <DownloadButton content={ensureString(response)} filename="regional-resource-map.md" label="Export Dossier" />
                </div>
                
                <div 
                  className="prose prose-emerald max-w-none text-text-primary dark:text-dark-text-primary dark:prose-invert mb-14 font-medium leading-relaxed text-lg"
                  dangerouslySetInnerHTML={{ __html: response.replace(/\*\*(.*?)\*\*/g, '<strong class="font-bold text-emerald-600">$1</strong>').replace(/\n/g, '<br/>') }}
                />

                {links.length > 0 && (
                  <div className="pt-10 border-t border-gray-100 dark:border-dark-gray-800">
                    <h4 className="text-[0.6rem] font-black text-gray-400 uppercase tracking-[0.4em] mb-8 flex items-center">
                      <span className="mr-3">📂</span> Verified Regional Portals
                    </h4>
                    <GroundingLinks links={links} />
                  </div>
                )}
                
                <div className="mt-14 flex justify-center pt-10 border-t border-gray-100 dark:border-dark-gray-800">
                  <FeedbackButtons onFeedback={setFeedback} initialFeedback={feedback} />
                </div>
              </div>
            </div>
          ) : (
            <div className="h-full min-h-[600px] flex flex-col items-center justify-center bg-gray-50 rounded-[4rem] border-4 border-dashed border-gray-100 p-20 text-center dark:bg-dark-gray-900/20 dark:border-dark-gray-800">
              <div className="relative mb-10">
                <div className="w-40 h-40 bg-white rounded-[3rem] flex items-center justify-center text-8xl shadow-xl dark:bg-dark-card-bg">🛰️</div>
                <div className="absolute -bottom-4 -right-4 w-16 h-16 bg-[#10B981] rounded-2xl flex items-center justify-center text-white text-3xl shadow-2xl border-4 border-white">
                  📍
                </div>
              </div>
              <h3 className="text-3xl font-black text-gray-300 dark:text-dark-gray-700 mb-4 tracking-tight uppercase">Scout Offline</h3>
              <p className="text-gray-400 font-bold max-w-sm mx-auto leading-relaxed dark:text-dark-gray-600">
                Define a physical resource to locate near <span className="text-emerald-500">{locationName}</span>. Use the architect panel on the left to begin regional mapping.
              </p>
            </div>
          )}
        </div>
      </div>

      <div className="pt-12 text-center opacity-40">
         <p className="text-[0.6rem] font-black uppercase tracking-[0.6em]">Ecosystem Engine v3.1 • Geographic Logic Active</p>
      </div>
    </div>
  );
};

export default MarketResearch;