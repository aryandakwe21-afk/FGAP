import React, { useState, useCallback, useEffect, useRef, useMemo } from 'react';
import { Link } from 'react-router-dom';
import LoadingSpinner from '../components/LoadingSpinner';
import FeedbackButtons from '../components/FeedbackButtons';
import DownloadButton from '../components/DownloadButton';
import { generatePitchDeckContent, generateIndustrySpecificPitches, speakText, splitIntoSpeechChunks, startChatSession, sendChatMessage } from '../services/geminiService';
import { useNotification } from '../components/NotificationSystem';
import { BusinessStage } from '../types';
import { Chat } from '@google/genai';

interface PitchDeckAssistantProps {
  organizationProfile: any | null;
}

const formatPitchDeckToMarkdown = (sections: any[]): string => {
  let markdown = `# Pitch Deck - Founders Guru India\n\n`;
  sections.forEach(section => {
    markdown += `## ${section.title}\n`;
    section.content.forEach(item => { markdown += `- ${item}\n`; });
    markdown += `\n`;
  });
  return markdown;
};

const formatMarkdownToHtml = (markdown: string): string => {
  if (!markdown) return '';
  let html = markdown.replace(/\*\*(.*?)\*\*/g, '<strong class="font-black text-primary">$1</strong>');
  const blocks = html.split(/(?:\r?\n){2,}/); 
  let processedBlocks: string[] = [];
  blocks.forEach(block => {
    let currentBlock = block.trim();
    if (!currentBlock) return;
    if (currentBlock.startsWith('- ') || currentBlock.startsWith('* ')) {
      const listItems = currentBlock.split('\n').filter(line => line.startsWith('- ') || line.startsWith('* '));
      processedBlocks.push(`<ul class="list-disc ml-6 space-y-3 mb-6">${listItems.map(item => `<li class="text-text-secondary dark:text-dark-text-secondary font-medium leading-relaxed">${item.substring(2).trim()}</li>`).join('')}</ul>`);
    } else {
      processedBlocks.push(`<p class="mb-5 leading-[1.8] text-text-secondary dark:text-dark-text-secondary font-medium text-base">${currentBlock.replace(/\n/g, '<br/>')}</p>`);
    }
  });
  return processedBlocks.join('\n');
};

const SlideIcon = ({ title }: { title: string }) => {
  const t = title.toLowerCase();
  if (t.includes('problem')) return <span>🧩</span>;
  if (t.includes('solution')) return <span>💡</span>;
  if (t.includes('market')) return <span>🎯</span>;
  if (t.includes('revenue') || t.includes('business model')) return <span>💰</span>;
  if (t.includes('team')) return <span>👥</span>;
  if (t.includes('traction') || t.includes('roadmap')) return <span>📈</span>;
  if (t.includes('vision') || t.includes('mission')) return <span>🚀</span>;
  return <span>📄</span>;
};

const PitchDeckAssistant: React.FC<PitchDeckAssistantProps> = ({ organizationProfile }) => {
  const [activeTab, setActiveTab] = useState<'quick' | 'workshop'>('quick');
  const [workshopMessages, setWorkshopMessages] = useState<any[]>([]);
  const [workshopInput, setWorkshopInput] = useState<string>('');
  const [response, setResponse] = useState<any[] | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isAITyping, setIsAITyping] = useState<boolean>(false);
  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  
  const [readyPitches, setReadyPitches] = useState<any[]>([]);
  const [isPitchesLoading, setIsPitchesLoading] = useState<boolean>(false);
  const [isLoadingMore, setIsLoadingMore] = useState<boolean>(false);

  const { showNotification } = useNotification();
  const chatRef = useRef<Chat | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);
  const audioRef = useRef<AudioBufferSourceNode | null>(null);
  
  const industry = organizationProfile?.industry || 'Startup';
  const orgName = organizationProfile?.name || 'Your Venture';
  const businessStage = localStorage.getItem('foundersGuru_businessStage') || BusinessStage.IDEA;
  const advisorVoice = localStorage.getItem('foundersGuru_advisorVoice') || 'Rohan';

  const audioTextQueueRef = useRef<string[]>([]);
  const audioBufferQueueRef = useRef<AudioBuffer[]>([]);
  const isFetchingBufferRef = useRef<boolean>(false);
  const currentAudioSourceRef = useRef<AudioBufferSourceNode | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);

  const stageTheme = useMemo(() => {
    if (businessStage === BusinessStage.MVP) {
      return {
        color: 'from-[#4169E1] to-[#2b4acb]',
        accent: 'text-[#4169E1]',
        bgLight: 'bg-blue-50',
        label: 'Building Phase',
        focus: 'MVP & Traction'
      };
    }
    return {
      color: 'from-[#6B46C1] to-[#4c1d95]',
      accent: 'text-[#6B46C1]',
      bgLight: 'bg-purple-50',
      label: 'Dreaming Phase',
      focus: 'Vision & Problem-Fit'
    };
  }, [businessStage]);

  useEffect(() => {
    const fetchPitches = async () => {
      setIsPitchesLoading(true);
      try {
        const pitches = await generateIndustrySpecificPitches(industry);
        setReadyPitches(pitches);
      } catch (err) { console.error("Pitch load failed"); } finally { setIsPitchesLoading(false); }
    };
    fetchPitches();
  }, [industry]);

  useEffect(() => {
    if (activeTab === 'workshop' && !chatRef.current) {
      const initialMsg = {
        id: 'init',
        role: 'model',
        content: `Welcome to the Narrative Workshop for **${orgName}**. I am your Pitch Architect. Let's craft a compelling story for the **${industry}** sector. What is the single biggest problem you are solving today?`,
        timestamp: Date.now()
      };
      setWorkshopMessages([initialMsg]);
      chatRef.current = startChatSession([initialMsg], organizationProfile, 
        `You are a world-class Pitch Deck Architect for Indian Startups. 
        Your goal is to converse with the founder to extract deep insights for their slide deck.
        Focus on: Problem, Solution, Market Opportunity, Revenue Model, and Team.
        Be encouraging but rigorous. Ask one probing question at a time.
        Keep your advice actionable and specific to the Indian market.`
      );
    }
  }, [activeTab, orgName, industry, organizationProfile]);

  useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [workshopMessages, isAITyping]);

  const handleWorkshopSubmit = useCallback(async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!workshopInput.trim() || isAITyping) return;

    if (isRecording) {
      recognitionRef.current?.stop();
      setIsRecording(false);
    }

    const userMsg = { id: Date.now() + '-u', role: 'user', content: workshopInput, timestamp: Date.now() };
    setWorkshopMessages(prev => [...prev, userMsg]);
    setWorkshopInput('');
    setIsAITyping(true);
    const modelId = Date.now() + '-m';

    try {
      if (!chatRef.current) return;
      let fullContent = '';
      for await (const chunk of sendChatMessage(chatRef.current, workshopInput)) {
        if (chunk.text) {
          fullContent += chunk.text;
          setIsAITyping(false);
          setWorkshopMessages(prev => {
            const existing = prev.find(m => m.id === modelId);
            if (existing) return prev.map(m => m.id === modelId ? { ...m, content: fullContent } : m);
            return [...prev, { id: modelId, role: 'model', content: fullContent, isStreaming: true, timestamp: Date.now() }];
          });
        }
      }
      setWorkshopMessages(prev => prev.map(m => m.id === modelId ? { ...m, isStreaming: false } : m));
    } catch (err: any) {
      showNotification("Workshop connection error", "error");
    } finally { setIsAITyping(false); }
  }, [workshopInput, isAITyping, isRecording, showNotification]);

  const finalizeDeck = async () => {
    const chatTranscript = workshopMessages.map(m => `${m.role.toUpperCase()}: ${m.content}`).join('\n');
    setIsLoading(true);
    setResponse(null);
    try {
      const content = await generatePitchDeckContent(`Based on this conversation:\n${chatTranscript}`);
      setResponse(content);
      showNotification("Strategy deck synthesized from workshop.", "success");
      window.scrollTo({ top: 1000, behavior: 'smooth' });
    } catch (err) {
      showNotification("Failed to finalize deck content.", "error");
    } finally {
      setIsLoading(false);
    }
  };

  const stopAllAudio = useCallback(() => {
    if (currentAudioSourceRef.current) {
      currentAudioSourceRef.current.stop();
      currentAudioSourceRef.current = null;
    }
    audioTextQueueRef.current = [];
    audioBufferQueueRef.current = [];
    isFetchingBufferRef.current = false;
    setIsSpeaking(false);
  }, []);

  const prefetchNextBuffer = useCallback(async () => {
    if (isFetchingBufferRef.current || audioTextQueueRef.current.length === 0) return;
    if (audioBufferQueueRef.current.length >= 2) return;

    isFetchingBufferRef.current = true;
    const nextText = audioTextQueueRef.current.shift()!;
    try {
      const buffer = await speakText(nextText, advisorVoice);
      if (buffer) {
        audioBufferQueueRef.current.push(buffer);
      }
    } catch (err) {
      console.error("Prefetch failed", err);
    } finally {
      isFetchingBufferRef.current = false;
      prefetchNextBuffer();
    }
  }, [advisorVoice]);

  const playNextFromQueue = useCallback(() => {
    if (!isSpeaking) return;

    if (audioBufferQueueRef.current.length === 0) {
      if (audioTextQueueRef.current.length === 0 && !isFetchingBufferRef.current) {
        setIsSpeaking(false);
      } else {
        setTimeout(playNextFromQueue, 100);
      }
      return;
    }

    const buffer = audioBufferQueueRef.current.shift()!;
    if (!audioContextRef.current) {
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
    }
    
    const src = audioContextRef.current.createBufferSource();
    src.buffer = buffer;
    src.connect(audioContextRef.current.destination);
    src.onended = () => {
      playNextFromQueue();
    };
    currentAudioSourceRef.current = src;
    src.start();
    
    prefetchNextBuffer();
  }, [isSpeaking, prefetchNextBuffer]);

  const handleListenToPitch = () => {
    if (isSpeaking) {
      stopAllAudio();
      return;
    }
    if (!response) return;
    
    const narrative = response.map(s => `${s.title}: ${s.content.join('. ')}`).join('. ');
    const chunks = splitIntoSpeechChunks(narrative);
    audioTextQueueRef.current = chunks;
    setIsSpeaking(true);

    prefetchNextBuffer().then(() => {
      playNextFromQueue();
    });
  };

  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = true;
      recognitionRef.current.interimResults = true;
      recognitionRef.current.lang = 'en-IN';

      recognitionRef.current.onresult = (event: any) => {
        let transcript = '';
        for (let i = event.resultIndex; i < event.results.length; i++) { transcript += event.results[i][0].transcript; }
        setWorkshopInput(prev => prev + (prev ? ' ' : '') + transcript);
      };
      recognitionRef.current.onend = () => setIsRecording(false);
    }
  }, []);

  const toggleRecording = () => {
    if (isRecording) { recognitionRef.current?.stop(); setIsRecording(false); }
    else {
      if (!recognitionRef.current) {
        showNotification("STT not supported", "error");
        return;
      }
      recognitionRef.current.start(); setIsRecording(true);
    }
  };

  const handleLoadMore = async () => {
    setIsLoadingMore(true);
    try {
      const morePitches = await generateIndustrySpecificPitches(industry);
      setReadyPitches(prev => [...prev, ...morePitches]);
      showNotification("New narrative strategies retrieved.", "success");
    } catch (err) {
      showNotification("Failed to fetch more templates.", "error");
    } finally {
      setIsLoadingMore(false);
    }
  };

  return (
    <div className="space-y-8 pb-40">
      <Link to="/" className="inline-flex items-center text-primary font-bold hover:underline mb-2 group">
        <svg className="w-5 h-5 mr-2 group-hover:-translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}><path d="M15 19l-7-7 7-7" strokeLinecap="round" strokeLinejoin="round"/></svg>
        Back to Dashboard
      </Link>
      
      {/* Animated Hero Header */}
      <div className={`bg-gradient-to-br ${stageTheme.color} p-12 rounded-[4rem] text-white shadow-3xl relative overflow-hidden transition-all duration-700`}>
        <div className="absolute top-0 right-0 w-96 h-96 bg-white/10 rounded-full -mr-48 -mt-48 blur-3xl animate-pulse"></div>
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-10">
          <div className="space-y-4">
            <div className="flex items-center space-x-5">
              <div className="p-5 bg-white/20 backdrop-blur-2xl rounded-[2rem] text-5xl shadow-2xl border border-white/20">📊</div>
              <div>
                <h1 className="text-5xl font-black tracking-tighter leading-tight">Pitch Assistant</h1>
                <div className="flex items-center space-x-2 mt-1">
                  <span className={`px-3 py-0.5 bg-white text-sm font-black rounded-full shadow-sm ${stageTheme.accent}`}>
                    {stageTheme.label}
                  </span>
                  <span className="text-xs font-bold opacity-80 uppercase tracking-widest">Focus: {stageTheme.focus}</span>
                </div>
              </div>
            </div>
            <p className="text-xl font-medium opacity-90 max-w-2xl leading-relaxed">
              Synthesizing your <span className="underline decoration-white/40 decoration-4 font-black">{industry}</span> narrative for early-stage capital.
            </p>
          </div>
          
          <div className="bg-white/10 backdrop-blur-3xl p-8 rounded-[3rem] border border-white/10 flex flex-col items-center shadow-inner">
             <div className="text-[0.65rem] font-black uppercase tracking-[0.3em] mb-4 opacity-70">Strategic Readiness</div>
             <div className="flex items-center space-x-3">
               <div className="w-3.5 h-3.5 bg-emerald-400 rounded-full animate-ping"></div>
               <span className="text-lg font-black tracking-tight uppercase">Architect Mode Active</span>
             </div>
          </div>
        </div>
      </div>

      {/* Tabs Container - Fixed Overlap */}
      <div className="sticky top-[72px] z-[40] -mx-6 px-6 py-4 bg-[#F8FAFC]/90 backdrop-blur-md dark:bg-dark-body-bg-start/90 border-b border-gray-100 dark:border-dark-gray-800 transition-all duration-300">
        <div className="flex space-x-3 bg-gray-100 p-1.5 rounded-[2rem] w-fit dark:bg-dark-gray-800 shadow-sm border border-gray-100 dark:border-dark-gray-700">
          <button onClick={() => setActiveTab('quick')} className={`px-10 py-3.5 rounded-[1.5rem] font-black text-xs uppercase tracking-widest transition-all active:scale-95 ${activeTab === 'quick' ? 'bg-white shadow-lg text-primary dark:bg-dark-card-bg' : 'text-gray-400 hover:text-gray-600'}`}>Narrative Templates</button>
          <button onClick={() => setActiveTab('workshop')} className={`px-10 py-3.5 rounded-[1.5rem] font-black text-xs uppercase tracking-widest transition-all active:scale-95 ${activeTab === 'workshop' ? 'bg-white shadow-lg text-primary dark:bg-dark-card-bg' : 'text-gray-400 hover:text-gray-600'}`}>Interactive Workshop</button>
        </div>
      </div>

      {activeTab === 'quick' ? (
        <div className="space-y-10 animate-fadeIn pt-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {isPitchesLoading ? (
              <div className="col-span-full py-24 flex flex-col items-center space-y-4">
                <LoadingSpinner />
                <span className="text-xs font-black text-gray-400 uppercase tracking-widest">Curating Industry Best Practices</span>
              </div>
            ) : readyPitches.map((pitch, idx) => (
              <button key={idx} onClick={() => { setActiveTab('workshop'); setWorkshopInput(pitch.details); }} className="group flex flex-col p-10 bg-white border-2 border-transparent rounded-[3.5rem] text-left hover:border-primary hover:shadow-3xl transition-all duration-500 dark:bg-dark-card-bg dark:border-dark-gray-800 shadow-xl">
                <div className={`${stageTheme.bgLight} w-16 h-16 rounded-3xl flex items-center justify-center text-3xl mb-8 group-hover:scale-110 transition-transform dark:bg-dark-gray-800`}>
                   {idx === 0 ? '🏆' : idx === 1 ? '🔥' : '📈'}
                </div>
                <h4 className="text-2xl font-black mb-4 group-hover:text-primary transition-colors leading-tight">{pitch.title}</h4>
                <p className="text-sm text-text-secondary dark:text-dark-text-secondary font-medium flex-grow leading-relaxed opacity-80">{pitch.oneLiner}</p>
                <div className={`mt-8 pt-8 border-t border-gray-50 dark:border-dark-gray-800 flex items-center text-[0.7rem] font-black uppercase tracking-[0.2em] text-gray-300 group-hover:${stageTheme.accent} transition-colors`}>
                  Start Building
                  <svg className="w-5 h-5 ml-2 group-hover:translate-x-2 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M14 5l7 7-7 7M3 12h18" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round"/></svg>
                </div>
              </button>
            ))}
          </div>
          <div className="flex justify-center">
            <button 
              onClick={handleLoadMore} 
              disabled={isLoadingMore}
              className="px-14 py-6 bg-white border-2 border-gray-100 text-text-primary font-black rounded-3xl hover:border-primary hover:text-primary transition-all shadow-2xl active:scale-95 disabled:opacity-50 text-lg"
            >
              {isLoadingMore ? 'Synthesizing...' : 'Load New Strategic Angles'}
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 animate-fadeIn pt-4">
          {/* Chat Workshop Column */}
          <div className="lg:col-span-8">
            <div className="flex flex-col h-[700px] bg-white rounded-[3.5rem] shadow-2xl overflow-hidden border border-gray-100 dark:bg-dark-card-bg dark:border-dark-gray-800 transition-all duration-300">
              {/* Header */}
              <div className="px-10 py-6 bg-primary text-white flex justify-between items-center shadow-lg">
                <div className="flex items-center space-x-4">
                  <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center text-xl">🏛️</div>
                  <div className="space-y-0.5">
                    <h3 className="font-black uppercase tracking-widest text-xs">Narrative Workshop</h3>
                    <p className="text-[0.6rem] font-bold opacity-70 uppercase tracking-widest">Consulting for {orgName}</p>
                  </div>
                </div>
                <button onClick={() => { chatRef.current = null; setActiveTab('workshop'); }} className="text-[0.65rem] font-black uppercase tracking-widest opacity-70 hover:opacity-100 transition-opacity bg-white/10 px-4 py-2 rounded-full border border-white/20">Reset Architect</button>
              </div>

              {/* Messages Area */}
              <div className="flex-grow overflow-y-auto p-8 space-y-10 bg-gray-50/50 dark:bg-dark-gray-900/10 custom-scrollbar">
                {workshopMessages.map((m) => (
                  <div key={m.id} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'} animate-fadeIn`}>
                    <div className={`max-w-[85%] p-7 md:p-9 rounded-[3rem] shadow-sm ${
                      m.role === 'user' 
                      ? 'bg-primary-dark text-white rounded-tr-none border border-primary-dark shadow-xl' 
                      : 'bg-white border border-gray-100 text-text-primary dark:bg-dark-gray-800 dark:border-dark-gray-700 dark:text-dark-text-primary rounded-tl-none shadow-md'
                    }`}>
                      {m.role === 'user' && (
                        <div className="text-[0.6rem] font-black uppercase tracking-widest mb-3 opacity-60">Venture Lead</div>
                      )}
                      <div 
                        className={`text-base leading-[1.8] prose prose-sm dark:prose-invert font-medium ${m.role === 'user' ? 'font-bold' : ''}`} 
                        dangerouslySetInnerHTML={{ __html: formatMarkdownToHtml(m.content) }} 
                      />
                    </div>
                  </div>
                ))}
                {isAITyping && (
                  <div className="flex justify-start">
                    <div className="bg-white border border-gray-100 p-4 px-8 rounded-full text-[0.65rem] font-black uppercase tracking-widest text-gray-400 animate-pulse dark:bg-dark-gray-800 dark:border-dark-gray-700 shadow-sm">
                      Synthesizing strategic input...
                    </div>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Input Area */}
              <form onSubmit={handleWorkshopSubmit} className="p-6 bg-white border-t border-gray-100 dark:bg-dark-card-bg dark:border-dark-gray-800 flex items-center space-x-4">
                <button 
                  type="button" 
                  onClick={toggleRecording} 
                  className={`p-5 rounded-2xl transition-all shadow-xl active:scale-90 border-4 ${isRecording ? 'bg-red-500 text-white animate-pulse border-red-200' : 'bg-gray-100 text-gray-500 hover:bg-gray-200 dark:bg-dark-gray-800 border-transparent'}`}
                  title="Speak to Architect"
                >
                  <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3z"/><path d="M17 11c0 2.76-2.24 5-5 5s-5-2.24-5-5H5c0 3.53 2.61 6.43 6 6.92V21h2v-3.08c3.39-.49 6-3.39 6-6.92h-2z"/></svg>
                </button>
                <input 
                  type="text" 
                  value={workshopInput} 
                  onChange={(e) => setWorkshopInput(e.target.value)} 
                  placeholder={isRecording ? "Listening to your vision..." : "Discuss your problem, market, or revenue model..."} 
                  className="flex-grow p-5 bg-gray-50 border-2 border-transparent rounded-[1.5rem] focus:border-primary focus:bg-white outline-none text-base font-bold dark:bg-dark-gray-800 dark:border-dark-gray-700 dark:text-dark-text-primary transition-all shadow-inner"
                  disabled={isAITyping}
                />
                <button 
                  type="submit" 
                  disabled={isAITyping || !workshopInput.trim()} 
                  className="p-5 bg-primary text-white rounded-2xl shadow-2xl active:scale-95 disabled:opacity-50 transition-all hover:bg-primary-dark"
                >
                  <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M13 5l7 7-7 7M5 12h14" />
                  </svg>
                </button>
              </form>
            </div>
          </div>

          {/* Action Column - Calibrated Sticky Offset */}
          <div className="lg:col-span-4 space-y-6">
            <div className="bg-white p-8 rounded-[3rem] shadow-xl border border-gray-100 dark:bg-dark-card-bg dark:border-dark-gray-800 sticky top-[140px] z-[35]">
               <h4 className="text-xl font-black mb-6 flex items-center">
                 <span className="mr-3">🚀</span> Deck Factory
               </h4>
               <p className="text-sm text-text-secondary dark:text-dark-text-secondary font-medium leading-relaxed mb-10 opacity-80">
                 The Pitch Architect is gathering narrative points. Once you feel your story is clear, trigger the synthesis to build your final artifact.
               </p>
               
               <button 
                 onClick={finalizeDeck}
                 disabled={isLoading || workshopMessages.length < 3}
                 className="w-full py-6 bg-emerald-600 text-white font-black rounded-3xl hover:bg-emerald-700 transition-all shadow-2xl active:scale-95 disabled:opacity-50 text-base flex items-center justify-center space-x-4 mb-4"
               >
                 {isLoading ? (
                   <>
                     <div className="w-5 h-5 border-3 border-white/30 border-t-white rounded-full animate-spin"></div>
                     <span>Synthesizing...</span>
                   </>
                 ) : (
                   <>
                     <span>Finalize Deck Artifact</span>
                     <SlideIcon title="vision" />
                   </>
                 )}
               </button>
               
               {workshopMessages.length < 3 && (
                 <p className="text-[0.6rem] font-black text-amber-600 uppercase tracking-widest text-center">
                   Speak more to unlock synthesis
                 </p>
               )}

               <div className="mt-12 pt-8 border-t border-gray-50 dark:border-dark-gray-800">
                  <h5 className="text-[0.65rem] font-black text-gray-400 uppercase tracking-[0.3em] mb-6">Current Progress</h5>
                  <div className="space-y-4">
                    {['Problem Identified', 'Solution Defined', 'Market Size Check', 'Revenue Logic'].map((step, i) => (
                      <div key={i} className="flex items-center space-x-3 opacity-40">
                         <div className="w-4 h-4 rounded-full border-2 border-gray-200"></div>
                         <span className="text-[0.7rem] font-bold text-gray-500">{step}</span>
                      </div>
                    ))}
                  </div>
               </div>
            </div>
          </div>
        </div>
      )}

      {response && (
        <div className="mt-20 animate-slideUp">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-10 sticky top-[132px] z-[38] bg-[#F8FAFC]/95 backdrop-blur-xl p-8 rounded-[3rem] border-2 border-white dark:bg-dark-body-bg-start/95 dark:border-dark-gray-800 shadow-xl shadow-gray-200/20">
            <div className="space-y-2">
              <span className={`text-xs font-black ${stageTheme.accent} uppercase tracking-[0.4em]`}>Narrative Artifact</span>
              <h3 className="text-5xl font-black text-text-primary dark:text-dark-text-primary tracking-tight">Your Slide Deck</h3>
            </div>
            <div className="flex items-center space-x-4">
              <button 
                onClick={handleListenToPitch} 
                className={`flex items-center space-x-4 px-10 py-5 rounded-[2rem] font-black transition-all shadow-3xl active:scale-95 text-sm uppercase tracking-widest border-4 ${isSpeaking ? 'bg-primary text-white border-blue-200 animate-pulse' : 'bg-white text-primary border-blue-100'}`}
              >
                {isSpeaking ? <span>Active Audio Session</span> : <span>Listen to Narrative</span>}
              </button>
              <DownloadButton content={formatPitchDeckToMarkdown(response)} filename="pitch-deck.md" label="Export Deck" />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-12">
            {response.map((section: any, index) => (
              <div key={index} className="group relative bg-white p-16 rounded-[4.5rem] border-8 border-gray-50 shadow-2xl hover:shadow-4xl transition-all duration-700 dark:bg-dark-card-bg dark:border-dark-gray-800">
                <div className="absolute top-12 right-12 text-[5rem] opacity-5 select-none font-black tracking-tighter text-primary">0{index + 1}</div>
                <div className="flex flex-col lg:flex-row items-start gap-12 relative z-10">
                  <div className={`w-24 h-24 ${stageTheme.bgLight} rounded-[2rem] flex items-center justify-center text-5xl shadow-inner dark:bg-dark-gray-800 shrink-0`}>
                    <SlideIcon title={section.title} />
                  </div>
                  <div className="flex-grow space-y-8">
                    <h4 className="text-4xl font-black text-text-primary dark:text-dark-text-primary tracking-tight">{section.title}</h4>
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-start">
                      <ul className="space-y-6">
                        {section.content.map((item: any, i: number) => (
                          <li key={i} className="flex items-start text-xl font-medium text-text-primary dark:text-dark-text-primary leading-relaxed opacity-90">
                            <span className="w-3 h-3 bg-primary/40 rounded-full mr-6 mt-3 flex-shrink-0"></span>
                            {item}
                          </li>
                        ))}
                      </ul>
                      
                      {/* Visual Callout / Focus Point */}
                      <div className={`p-8 rounded-[3rem] ${stageTheme.bgLight} dark:bg-dark-gray-800 border-2 border-dashed border-primary/20 flex flex-col justify-center`}>
                         <div className="text-[0.6rem] font-black uppercase tracking-[0.3em] text-primary mb-4">Focus Point</div>
                         <p className="text-2xl font-black text-text-primary dark:text-dark-text-primary italic leading-tight">
                            {section.content[0]?.split(' ').slice(0, 8).join(' ') + '...'}
                         </p>
                         <div className="mt-8 flex items-center space-x-2 text-primary font-black text-[0.65rem] uppercase tracking-widest">
                           <span>Slide Objective: {section.title.split(' ')[0]} Clarity</span>
                           <span className="w-8 h-0.5 bg-primary/20"></span>
                         </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-32 p-20 bg-gray-50 rounded-[5rem] text-center space-y-10 dark:bg-dark-gray-900/50">
            <div className="space-y-4">
              <h4 className="text-4xl font-black tracking-tight">Strategy Finalized</h4>
              <p className="text-text-secondary font-medium text-lg max-w-xl mx-auto">This narrative is now synced with your <span className="text-primary font-bold">Venture Health</span> profile.</p>
            </div>
            <div className="flex flex-wrap justify-center gap-6">
               <div className="px-8 py-4 bg-white rounded-3xl shadow-sm border border-gray-100 flex items-center space-x-3 dark:bg-dark-card-bg">
                  <span className="w-3 h-3 bg-emerald-400 rounded-full"></span>
                  <span className="text-xs font-black uppercase tracking-widest opacity-60">Investor Ready</span>
               </div>
               <div className="px-8 py-4 bg-white rounded-3xl shadow-sm border border-gray-100 flex items-center space-x-3 dark:bg-dark-card-bg">
                  <span className="w-3 h-3 bg-blue-400 rounded-full"></span>
                  <span className="text-xs font-black uppercase tracking-widest opacity-60">Narrative Validated</span>
               </div>
            </div>
            <div className="pt-10 flex flex-col md:flex-row items-center justify-center gap-4">
               <DownloadButton content={formatPitchDeckToMarkdown(response)} filename="pitch-deck.md" label="Download Strategy Artifact" />
               <Link to="/investor-connect" className="px-10 py-5 bg-emerald-600 text-white font-black rounded-2xl hover:bg-emerald-700 shadow-xl transition-all active:scale-95">
                 Connect with Investors →
               </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PitchDeckAssistant;