
import React, { useState, useCallback, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import LoadingSpinner from '../components/LoadingSpinner';
import GroundingLinks from '../components/GroundingLinks';
import { GoogleGenAI, Modality } from '@google/genai';
import { useNotification } from '../components/NotificationSystem';

interface InvestorConnectProps {
  organizationProfile: any | null;
}

const FancyMicIcon: React.FC<{ active?: boolean; size?: string }> = ({ active, size = "w-32 h-32" }) => (
  <div className={`relative ${size} transition-all duration-700 ${active ? 'scale-110 drop-shadow-[0_0_20px_rgba(16,185,129,0.4)]' : 'scale-100 opacity-40'}`}>
    <svg viewBox="0 0 24 24" fill="none" className={size} xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="micGradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={active ? "#10B981" : "#94a3b8"} />
          <stop offset="100%" stopColor={active ? "#059669" : "#64748b"} />
        </linearGradient>
      </defs>
      {/* Mic Body */}
      <rect x="9" y="2" width="6" height="12" rx="3" fill="url(#micGradient)" />
      {/* Grill details */}
      <path d="M9 5H15M9 8H15M9 11H15" stroke="white" strokeOpacity="0.2" strokeWidth="0.5" />
      {/* Stand Base */}
      <path d="M19 11C19 14.866 15.866 18 12 18C8.13401 18 5 14.866 5 11" stroke={active ? "#10B981" : "#94a3b8"} strokeWidth="1.5" strokeLinecap="round" />
      <path d="M12 18V22M8 22H16" stroke={active ? "#10B981" : "#94a3b8"} strokeWidth="1.5" strokeLinecap="round" />
      {/* Power Indicator */}
      {active && <circle cx="12" cy="11" r="0.8" fill="#fff" className="animate-pulse" />}
    </svg>
    {active && (
      <div className="absolute inset-0 bg-emerald-400/20 rounded-full blur-2xl animate-pulse -z-10" />
    )}
  </div>
);

const InvestorConnect: React.FC<InvestorConnectProps> = ({ organizationProfile }) => {
  const [activeTab, setActiveTab] = useState<'match' | 'pitch'>('match');
  const [isMatching, setIsMatching] = useState(false);
  const [matches, setMatches] = useState<{ text: string; links: any[] } | null>(null);
  const [isLiveActive, setIsLiveActive] = useState(false);
  const [pitchTranscript, setPitchTranscript] = useState<{role: 'investor' | 'founder', text: string}[]>([]);
  const { showNotification } = useNotification();

  const audioContextRef = useRef<AudioContext | null>(null);
  const sessionRef = useRef<any>(null);

  const industry = organizationProfile?.industry || 'Startup';
  const orgName = organizationProfile?.name || 'Your Venture';

  const handleMatchInvestors = useCallback(async () => {
    setIsMatching(true);
    setMatches(null);
    try {
      // Corrected: Strict adherence to Gemini API initialization guidelines
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const response = await ai.models.generateContent({
        model: 'gemini-3-pro-preview',
        contents: `Based on this startup profile: ${JSON.stringify(organizationProfile)}, identify 5-7 real-world Venture Capital firms, Angel Networks, or Incubators in India that specialize in this sector (${industry}). Provide a brief reason for each match and link to their website.`,
        config: { tools: [{ googleSearch: {} }] }
      });

      const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
      const links = groundingChunks.filter((c: any) => c.web).map((c: any) => ({ uri: c.web.uri, title: c.web.title }));
      
      setMatches({ text: response.text || '', links });
      showNotification("Matched with potential investors!", "success");
    } catch (error: any) {
      showNotification("Scouting failed: " + error.message, "error");
    } finally {
      setIsMatching(false);
    }
  }, [organizationProfile, industry, showNotification]);

  const startLivePitch = async () => {
    if (isLiveActive) return;
    setPitchTranscript([]);
    
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      // Corrected: Strict adherence to Gemini API initialization guidelines
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      
      const inputCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
      const outputCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      audioContextRef.current = outputCtx;

      let nextStartTime = 0;
      const sources = new Set<AudioBufferSourceNode>();

      const sessionPromise = ai.live.connect({
        model: 'gemini-2.5-flash-native-audio-preview-12-2025',
        callbacks: {
          onopen: () => {
            const source = inputCtx.createMediaStreamSource(stream);
            const scriptProcessor = inputCtx.createScriptProcessor(4096, 1, 1);
            scriptProcessor.onaudioprocess = (e) => {
              const inputData = e.inputBuffer.getChannelData(0);
              const l = inputData.length;
              const int16 = new Int16Array(l);
              for (let i = 0; i < l; i++) int16[i] = inputData[i] * 32768;
              const bytes = new Uint8Array(int16.buffer);
              let binary = '';
              for (let i = 0; i < bytes.byteLength; i++) binary += String.fromCharCode(bytes[i]);
              const base64 = btoa(binary);
              sessionPromise.then(s => s.sendRealtimeInput({ media: { data: base64, mimeType: 'audio/pcm;rate=16000' } }));
            };
            source.connect(scriptProcessor);
            scriptProcessor.connect(inputCtx.destination);
            setIsLiveActive(true);
            showNotification("Investor is listening. Start your pitch!", "info");
          },
          onmessage: async (msg) => {
            const audioData = msg.serverContent?.modelTurn?.parts[0]?.inlineData?.data;
            if (audioData) {
              const binary = atob(audioData);
              const bytes = new Uint8Array(binary.length);
              for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
              const dataInt16 = new Int16Array(bytes.buffer);
              const buffer = outputCtx.createBuffer(1, dataInt16.length, 24000);
              const channelData = buffer.getChannelData(0);
              for (let i = 0; i < dataInt16.length; i++) channelData[i] = dataInt16[i] / 32768.0;

              const source = outputCtx.createBufferSource();
              source.buffer = buffer;
              source.connect(outputCtx.destination);
              nextStartTime = Math.max(nextStartTime, outputCtx.currentTime);
              source.start(nextStartTime);
              nextStartTime += buffer.duration;
              sources.add(source);
            }
            if (msg.serverContent?.outputTranscription) {
              setPitchTranscript(prev => [...prev, { role: 'investor', text: msg.serverContent?.outputTranscription?.text || '' }]);
            } else if (msg.serverContent?.inputTranscription) {
              setPitchTranscript(prev => [...prev, { role: 'founder', text: msg.serverContent?.inputTranscription?.text || '' }]);
            }
          },
          onclose: () => setIsLiveActive(false),
          onerror: () => setIsLiveActive(false)
        },
        config: {
          responseModalities: [Modality.AUDIO],
          outputAudioTranscription: {},
          inputAudioTranscription: {},
          systemInstruction: `You are a savvy, skeptical, but fair Venture Capitalist in India. You are listening to an elevator pitch from a founder. 
          Startup Context: ${industry} business called ${orgName}.
          Your goal is to interrupt with hard questions about business model, scalability, unit economics, and competition. 
          Be professional but direct. Don't be too easy. If the pitch is good, tell them you'll follow up. If bad, tell them why you pass.`
        }
      });

      sessionRef.current = await sessionPromise;
    } catch (err: any) {
      showNotification("Access denied: " + err.message, "error");
    }
  };

  const stopLivePitch = () => {
    sessionRef.current?.close();
    setIsLiveActive(false);
    showNotification("Pitch session ended.", "info");
  };

  return (
    <div className="space-y-6 pb-24">
      <Link to="/" className="inline-flex items-center text-primary font-bold hover:underline mb-4">
        ← Back to Dashboard
      </Link>

      {/* Hero Header */}
      <div className="bg-[#10B981] p-10 rounded-[3rem] text-white shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -mr-32 -mt-32 blur-3xl animate-pulse"></div>
        <div className="relative z-10 flex items-center space-x-8">
          <div className="w-20 h-20 bg-white/20 backdrop-blur-md rounded-3xl flex items-center justify-center text-5xl">
            🤝
          </div>
          <div>
            <h1 className="text-4xl font-black mb-2 tracking-tight">Investor Connect</h1>
            <p className="text-lg opacity-90 font-medium">
              Scouting and securing capital in the <span className="underline decoration-emerald-300 font-bold">{industry}</span> ecosystem.
            </p>
          </div>
        </div>
      </div>

      {/* Tab Switcher */}
      <div className="flex space-x-2 bg-gray-100 p-1.5 rounded-2xl w-fit dark:bg-dark-gray-800">
        <button 
          onClick={() => setActiveTab('match')}
          className={`px-8 py-3 rounded-xl font-bold transition-all ${activeTab === 'match' ? 'bg-card-bg shadow-md text-primary dark:bg-dark-card-bg' : 'text-gray-500'}`}
        >
          Investor Scout
        </button>
        <button 
          onClick={() => setActiveTab('pitch')}
          className={`px-8 py-3 rounded-xl font-bold transition-all ${activeTab === 'pitch' ? 'bg-card-bg shadow-md text-primary dark:bg-dark-card-bg' : 'text-gray-500'}`}
        >
          Boardroom Sim
        </button>
      </div>

      {activeTab === 'match' ? (
        <div className="space-y-6">
          <div className="bg-emerald-50 p-6 rounded-3xl border border-emerald-100 dark:bg-emerald-950/20 dark:border-emerald-900/30">
            <h3 className="text-xl font-black text-emerald-700 dark:text-emerald-400 mb-2">Fundraising Strategy</h3>
            <p className="text-emerald-600 dark:text-emerald-500 font-medium leading-relaxed">
              Targeted research identifies investors currently active in {industry}. We analyze their portfolio fit for {orgName}.
            </p>
            <button 
              onClick={handleMatchInvestors}
              disabled={isMatching}
              className="mt-6 px-10 py-4 bg-emerald-600 text-white font-black rounded-2xl hover:bg-emerald-700 transition-all shadow-xl active:scale-95 disabled:opacity-50"
            >
              {isMatching ? 'Scouting Ecosystem...' : 'Identify Targets'}
            </button>
          </div>

          {isMatching && (
            <div className="py-20 text-center">
              <LoadingSpinner />
              <p className="mt-4 text-emerald-600 font-black animate-pulse uppercase tracking-widest text-sm">Mapping Capital Networks...</p>
            </div>
          )}

          {matches && (
            <div className="mt-8 p-10 bg-card-bg rounded-[3.5rem] border-2 border-gray-50 shadow-2xl dark:bg-dark-card-bg dark:border-dark-gray-700">
              <div className="flex items-center justify-between mb-10 pb-6 border-b border-gray-50 dark:border-dark-gray-800">
                <div className="space-y-1">
                  <span className="text-[0.7rem] font-black uppercase tracking-widest text-emerald-500">Scout Findings</span>
                  <h3 className="text-3xl font-black text-text-primary dark:text-dark-text-primary">Capital Opportunities</h3>
                </div>
              </div>
              
              <div 
                className="prose prose-emerald max-w-none text-text-primary dark:text-dark-text-primary dark:prose-invert mb-10 font-medium leading-relaxed"
                dangerouslySetInnerHTML={{ __html: matches.text.replace(/\*\*(.*?)\*\*/g, '<strong class="font-bold text-emerald-600">$1</strong>').replace(/\n/g, '<br/>') }}
              />
              
              <div className="pt-8 border-t border-gray-50 dark:border-dark-gray-800">
                <h4 className="text-sm font-black text-gray-400 uppercase tracking-widest mb-4">Official Portals</h4>
                <GroundingLinks links={matches.links} />
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-6">
          <div className="bg-card-bg p-10 rounded-[3rem] border border-gray-100 shadow-xl dark:bg-dark-card-bg dark:border-dark-gray-700">
            <div className="flex flex-col md:flex-row items-center gap-10">
              <div className="flex-1 space-y-6">
                <div className="flex items-center space-x-3">
                  <span className="px-3 py-1 bg-blue-100 text-blue-600 text-[0.6rem] font-black uppercase tracking-widest rounded-full dark:bg-blue-900/30 dark:text-blue-300">
                    Real-Time Simulator
                  </span>
                  <span className="w-2 h-2 bg-gray-300 rounded-full"></span>
                  <span className="text-gray-400 text-xs font-bold uppercase tracking-widest">Live API</span>
                </div>
                <h3 className="text-4xl font-black text-text-primary dark:text-dark-text-primary leading-tight">
                  Enter the Boardroom
                </h3>
                <p className="text-text-secondary dark:text-dark-text-secondary font-medium leading-relaxed">
                  Pitch to a savvy, skeptical VC. They will interrupt you. They will ask about your churn, your CAC, and your exit strategy. Use this to harden your narrative.
                </p>
                <div className="pt-4">
                  {isLiveActive ? (
                    <button 
                      onClick={stopLivePitch}
                      className="px-12 py-5 bg-red-500 text-white font-black rounded-2xl hover:bg-red-600 transition-all shadow-xl animate-pulse active:scale-95 text-lg"
                    >
                      Exit Session
                    </button>
                  ) : (
                    <button 
                      onClick={startLivePitch}
                      className="px-12 py-5 bg-[#10B981] text-white font-black rounded-2xl hover:bg-emerald-600 transition-all shadow-xl active:scale-95 text-lg"
                    >
                      Enter Boardroom
                    </button>
                  )}
                </div>
              </div>
              <div className={`w-full md:w-64 aspect-square rounded-[2.5rem] flex items-center justify-center transition-all duration-500 ${isLiveActive ? 'bg-emerald-500/10' : 'bg-gray-50 dark:bg-dark-gray-800'}`}>
                <FancyMicIcon active={isLiveActive} />
              </div>
            </div>
          </div>

          {isLiveActive && (
            <div className="mt-8 bg-gray-900 p-8 rounded-[4rem] border-8 border-gray-800 shadow-3xl overflow-hidden relative">
              <div className="flex items-center justify-between mb-8">
                <div className="flex items-center space-x-4">
                  <div className="w-3 h-3 bg-red-500 rounded-full animate-ping"></div>
                  <h4 className="text-white font-black uppercase tracking-[0.2em] text-sm">Boardroom In Session</h4>
                </div>
                <div className="text-emerald-400 font-black text-[0.65rem] uppercase tracking-widest">Live Transcript</div>
              </div>
              
              <div className="h-[400px] overflow-y-auto space-y-6 pr-4 custom-scrollbar">
                {pitchTranscript.length === 0 && (
                  <div className="h-full flex flex-col items-center justify-center text-gray-700 space-y-6">
                    <FancyMicIcon active={true} size="w-16 h-16" />
                    <p className="font-bold text-center opacity-40">The Investor is waiting for your opening line...<br/><span className="text-xs font-medium uppercase tracking-widest">Speech to Text Ready</span></p>
                  </div>
                )}
                {pitchTranscript.map((t, i) => (
                  <div key={i} className={`flex ${t.role === 'founder' ? 'justify-end' : 'justify-start'} animate-fadeIn`}>
                    <div className={`p-5 px-7 rounded-[2rem] max-w-[85%] font-bold leading-relaxed shadow-sm ${
                      t.role === 'founder' 
                      ? 'bg-emerald-600 text-white rounded-tr-none border border-emerald-500 ring-4 ring-emerald-500/20' 
                      : 'bg-gray-800 text-gray-100 border border-gray-700 rounded-tl-none font-medium'
                    }`}>
                      <span className="block text-[0.55rem] font-black uppercase tracking-widest mb-1 opacity-70">
                        {t.role === 'founder' ? 'Founder (You)' : 'Investor'}
                      </span>
                      {t.text}
                    </div>
                  </div>
                ))}
              </div>
              
              <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center space-x-2 bg-white/5 backdrop-blur-md px-6 py-2 rounded-full border border-white/10">
                 <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse"></div>
                 <span className="text-[0.6rem] font-black text-gray-400 uppercase tracking-widest">Audio Processing Active</span>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default InvestorConnect;
