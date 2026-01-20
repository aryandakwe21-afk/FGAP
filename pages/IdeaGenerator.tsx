import React, { useState, useCallback, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import LoadingSpinner from '../components/LoadingSpinner';
import DownloadButton from '../components/DownloadButton';
import { generateIdea, generateIndustrySpecificIdeas, speakText } from '../services/geminiService';
import { useNotification } from '../components/NotificationSystem';

interface IdeaGeneratorProps {
  organizationProfile: any | null;
}

const formatMarkdownToHtml = (markdown: string): string => {
  if (!markdown) return '';
  let html = markdown.replace(/\*\*(.*?)\*\*/g, '<strong class="font-bold text-[#FF4500]">$1</strong>');
  const blocks = html.split(/(?:\r?\n){2,}/); 
  let processedBlocks: string[] = [];
  blocks.forEach(block => {
    let currentBlock = block.trim();
    if (!currentBlock) return;
    if (currentBlock.startsWith('- ') || currentBlock.startsWith('* ')) {
      const listItems = currentBlock.split('\n').filter(line => line.startsWith('- ') || line.startsWith('* '));
      processedBlocks.push(`<ul class="list-disc ml-5 space-y-2 mb-4">${listItems.map(item => `<li class="text-text-secondary dark:text-dark-text-secondary font-medium">${item.substring(2).trim()}</li>`).join('')}</ul>`);
    } else {
      processedBlocks.push(`<p class="mb-4 leading-relaxed text-text-secondary dark:text-dark-text-secondary font-medium">${currentBlock.replace(/\n/g, '<br/>')}</p>`);
    }
  });
  return processedBlocks.join('\n');
};

const IdeaGenerator: React.FC<IdeaGeneratorProps> = ({ organizationProfile }) => {
  const [activeTab, setActiveTab] = useState<'quick' | 'lab'>('quick');
  const [prompt, setPrompt] = useState<string>('');
  const [response, setResponse] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [readyIdeas, setReadyIdeas] = useState<any[]>([]);
  const [isReadyLoading, setIsReadyLoading] = useState<boolean>(false);
  const [isLoadingMore, setIsLoadingMore] = useState<boolean>(false);

  const { showNotification } = useNotification();
  const audioRef = useRef<AudioBufferSourceNode | null>(null);
  const recognitionRef = useRef<any>(null);
  const industry = organizationProfile?.industry || 'Startup';
  const advisorVoice = localStorage.getItem('foundersGuru_advisorVoice') || 'Rohan';

  useEffect(() => {
    const fetchReadyIdeas = async () => {
      setIsReadyLoading(true);
      try {
        const ideas = await generateIndustrySpecificIdeas(industry);
        setReadyIdeas(ideas);
      } catch (err) {} finally { setIsReadyLoading(false); }
    };
    fetchReadyIdeas();
  }, [industry]);

  const handleLoadMore = async () => {
    setIsLoadingMore(true);
    try {
      const moreIdeas = await generateIndustrySpecificIdeas(industry);
      setReadyIdeas(prev => [...prev, ...moreIdeas]);
      showNotification("New innovative paths identified.", "success");
    } catch (err) {
      showNotification("Failed to fetch more ideas.", "error");
    } finally {
      setIsLoadingMore(false);
    }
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
        for (let i = event.resultIndex; i < event.results.length; i++) {
          transcript += event.results[i][0].transcript;
        }
        setPrompt(prev => prev + (prev ? ' ' : '') + transcript);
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

  const handleSubmit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim()) return;

    if (isRecording) {
      recognitionRef.current?.stop();
      setIsRecording(false);
    }

    setIsLoading(true);
    setResponse('');
    try {
      const generatedIdea = await generateIdea(prompt);
      setResponse(generatedIdea);
    } catch (err: any) {
      showNotification(err.message, "error");
    } finally { setIsLoading(false); }
  }, [prompt, showNotification, isRecording]);

  const handleListen = async () => {
    if (isSpeaking) { audioRef.current?.stop(); setIsSpeaking(false); return; }
    if (!response) return;
    setIsSpeaking(true);
    const buffer = await speakText(response, advisorVoice);
    if (buffer) {
      const ctx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      const src = ctx.createBufferSource();
      src.buffer = buffer; src.connect(ctx.destination);
      src.onended = () => setIsSpeaking(false);
      audioRef.current = src; src.start();
    } else setIsSpeaking(false);
  };

  return (
    <div className="space-y-10 pb-32 max-w-4xl mx-auto px-4">
      <Link to="/" className="inline-flex items-center text-primary font-bold hover:underline group">
        <svg className="w-5 h-5 mr-2 group-hover:-translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}><path d="M15 19l-7-7 7-7" strokeLinecap="round" strokeLinejoin="round"/></svg>
        Dashboard
      </Link>

      <div className="bg-[#FF4500] p-12 rounded-[3.5rem] text-white shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-white/10 rounded-full -mr-32 -mt-32 blur-3xl animate-pulse"></div>
        <div className="relative z-10 space-y-4">
          <div className="flex items-center space-x-5">
            <div className="w-16 h-16 bg-white/20 backdrop-blur-md rounded-[1.5rem] flex items-center justify-center text-4xl shadow-xl">💡</div>
            <div>
              <h1 className="text-4xl font-black tracking-tighter leading-tight">Idea Lab</h1>
              <div className="flex items-center space-x-2 mt-1">
                <span className="px-3 py-0.5 bg-white/20 text-white text-[0.6rem] font-black uppercase tracking-widest rounded-full border border-white/30">Dreaming Phase</span>
              </div>
            </div>
          </div>
          <p className="text-xl font-medium opacity-90 leading-relaxed max-w-2xl">
            Architecting innovative business frameworks for the <span className="font-black underline decoration-white/40">{industry}</span> sector in India.
          </p>
        </div>
      </div>

      <div className="flex space-x-3 bg-gray-100 p-2 rounded-[2rem] w-fit dark:bg-dark-gray-800 transition-all">
        <button onClick={() => setActiveTab('quick')} className={`px-10 py-3.5 rounded-[1.5rem] font-black text-sm transition-all active:scale-95 ${activeTab === 'quick' ? 'bg-white shadow-xl text-primary dark:bg-dark-card-bg' : 'text-gray-400 hover:text-gray-600'}`}>Smart Concepts</button>
        <button onClick={() => setActiveTab('lab')} className={`px-10 py-3.5 rounded-[1.5rem] font-black text-sm transition-all active:scale-95 ${activeTab === 'lab' ? 'bg-white shadow-xl text-primary dark:bg-dark-card-bg' : 'text-gray-400 hover:text-gray-600'}`}>Refinery Lab</button>
      </div>

      {activeTab === 'quick' ? (
        <div className="space-y-12 animate-fadeIn">
          <div className="space-y-6">
            {isReadyLoading ? (
              <div className="py-20 flex flex-col items-center space-y-4">
                <LoadingSpinner />
                <span className="text-xs font-black text-gray-400 uppercase tracking-widest">Identifying Market Gaps...</span>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-6">
                {readyIdeas.map((idea, idx) => (
                  <div key={idx} className="group bg-white dark:bg-dark-card-bg rounded-[2.5rem] border-2 border-gray-50 dark:border-dark-gray-800 shadow-sm hover:shadow-2xl hover:border-[#FF4500]/20 transition-all duration-500 overflow-hidden">
                    <div className="p-10 flex flex-col lg:flex-row items-start gap-10">
                      <div className="flex-grow space-y-6">
                        <div className="flex items-center space-x-3">
                           <span className="w-1.5 h-6 bg-[#FF4500] rounded-full"></span>
                           <h4 className="text-2xl font-black text-text-primary dark:text-dark-text-primary tracking-tight">{idea.name}</h4>
                        </div>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                          <div className="space-y-2">
                             <span className="text-[0.6rem] font-black uppercase tracking-widest text-[#FF4500]">Value Proposition</span>
                             <p className="text-sm font-bold text-text-secondary dark:text-dark-text-secondary leading-relaxed">{idea.valueProp}</p>
                          </div>
                          <div className="space-y-2">
                             <span className="text-[0.6rem] font-black uppercase tracking-widest text-gray-400">Target Audience</span>
                             <p className="text-sm font-bold text-text-secondary dark:text-dark-text-secondary leading-relaxed">{idea.audience}</p>
                          </div>
                        </div>

                        <div className="p-6 bg-gray-50 rounded-[1.5rem] dark:bg-dark-gray-800/50 border border-gray-100 dark:border-dark-gray-800">
                           <span className="text-[0.6rem] font-black uppercase tracking-widest text-gray-400 mb-2 block">Strategic Justification</span>
                           <p className="text-sm font-medium text-text-primary dark:text-dark-text-primary italic leading-relaxed">"{idea.reason}"</p>
                        </div>
                      </div>

                      <div className="shrink-0 w-full lg:w-fit">
                        <button 
                          onClick={() => { setPrompt(idea.name); setActiveTab('lab'); }}
                          className="w-full lg:w-fit px-8 py-5 bg-[#FF4500] text-white font-black rounded-2xl shadow-xl hover:bg-[#e03e00] transition-all active:scale-95 text-sm uppercase tracking-widest"
                        >
                          Refine Concept
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
          
          <div className="flex justify-center pt-4">
             <button 
               onClick={handleLoadMore} 
               disabled={isLoadingMore || isReadyLoading}
               className="group flex items-center space-x-4 px-12 py-5 bg-white dark:bg-dark-card-bg border-2 border-gray-100 dark:border-dark-gray-800 rounded-3xl font-black text-sm uppercase tracking-widest hover:border-[#FF4500] hover:text-[#FF4500] transition-all shadow-xl active:scale-95 disabled:opacity-50"
             >
               {isLoadingMore ? (
                 <>
                   <div className="w-4 h-4 border-2 border-[#FF4500] border-t-transparent rounded-full animate-spin"></div>
                   <span>Brainstorming...</span>
                 </>
               ) : (
                 <>
                   <span>Explore More Concepts</span>
                   <svg className="w-5 h-5 group-hover:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}><path d="M13 5l7 7-7 7M5 12h14" /></svg>
                 </>
               )}
             </button>
          </div>
        </div>
      ) : (
        <div className="space-y-10 animate-fadeIn">
          <div className="bg-white p-12 rounded-[3.5rem] border-8 border-gray-50 dark:bg-dark-card-bg dark:border-dark-gray-800 shadow-2xl relative">
            <form onSubmit={handleSubmit} className="space-y-8">
              <div className="relative">
                <div className="flex items-center justify-between mb-4 px-2">
                  <label className="text-[0.65rem] font-black uppercase tracking-[0.3em] text-gray-400">Blueprint Context</label>
                  <div className="flex items-center space-x-2">
                    <span className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse"></span>
                    <span className="text-[0.6rem] font-black text-emerald-500 uppercase tracking-widest">Natural Logic Processor Active</span>
                  </div>
                </div>
                <textarea
                  className="w-full p-10 bg-gray-50 border-4 border-transparent focus:border-[#FF4500] focus:bg-white outline-none transition-all text-lg font-bold dark:bg-dark-gray-800 dark:border-dark-gray-700 dark:text-dark-text-primary rounded-[2.5rem] shadow-inner min-h-[220px] resize-none leading-relaxed"
                  placeholder={isRecording ? "Listening to your vision..." : "Describe your startup concept, market target, or revenue hypothesis..."}
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  disabled={isLoading}
                />
                <button 
                  type="button" 
                  onClick={toggleRecording}
                  className={`absolute right-6 top-20 p-5 rounded-[2rem] transition-all shadow-2xl active:scale-90 border-4 ${isRecording ? 'bg-red-500 text-white animate-pulse border-red-200' : 'bg-white text-gray-400 hover:text-[#FF4500] border-gray-50 dark:bg-dark-card-bg dark:border-dark-gray-800'}`}
                  title="Speak your idea"
                >
                  <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 24 24"><path d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3z"/><path d="M17 11c0 2.76-2.24 5-5 5s-5-2.24-5-5H5c0 3.53 2.61 6.43 6 6.92V21h2v-3.08c3.39-.49 6-3.39 6-6.92h-2z"/></svg>
                </button>
              </div>
              <button 
                type="submit" 
                disabled={isLoading || !prompt.trim()} 
                className="w-full py-6 bg-[#FF4500] text-white font-black rounded-3xl hover:bg-[#e03e00] shadow-2xl text-xl transition-all active:scale-95 disabled:opacity-50 flex items-center justify-center space-x-4"
              >
                {isLoading ? (
                  <>
                    <div className="w-6 h-6 border-4 border-white/30 border-t-white rounded-full animate-spin"></div>
                    <span>Architecting Blueprint...</span>
                  </>
                ) : (
                  <span>Build Strategy Blueprint</span>
                )}
              </button>
            </form>
          </div>

          {response && (
            <div className="p-12 bg-white rounded-[4rem] border-2 border-gray-50 shadow-3xl dark:bg-dark-card-bg dark:border-dark-gray-800 animate-slideUp">
              <div className="flex flex-col md:flex-row md:items-center justify-between mb-10 pb-6 border-b border-gray-50 dark:border-dark-gray-700 gap-6">
                <div className="space-y-1">
                  <span className="text-[0.7rem] font-black uppercase tracking-widest text-[#FF4500]">Generated Artifact</span>
                  <h3 className="text-3xl font-black text-text-primary dark:text-dark-text-primary tracking-tight">Strategy Blueprint</h3>
                </div>
                <div className="flex items-center space-x-3">
                  <button 
                    onClick={handleListen} 
                    className={`px-8 py-3.5 rounded-2xl font-black text-xs uppercase tracking-widest transition-all shadow-xl active:scale-95 border-2 ${isSpeaking ? 'bg-[#FF4500] text-white border-orange-200 animate-pulse' : 'bg-white text-[#FF4500] border-orange-100 dark:bg-dark-gray-800'}`}
                  >
                    {isSpeaking ? 'Interacting...' : 'Audio Playback'}
                  </button>
                  <DownloadButton content={response} filename="idea-blueprint.md" label="Export" />
                </div>
              </div>
              
              <div 
                className="prose prose-orange max-w-none text-text-primary dark:text-dark-text-primary font-medium leading-relaxed text-lg" 
                dangerouslySetInnerHTML={{ __html: formatMarkdownToHtml(response) }} 
              />
              
              <div className="mt-16 p-10 bg-orange-50/50 dark:bg-orange-950/10 rounded-[3rem] border-2 border-dashed border-orange-200 dark:border-orange-900/30 text-center">
                 <h4 className="text-xl font-black text-[#FF4500] mb-4">Validate this Blueprint?</h4>
                 <p className="text-sm text-text-secondary dark:text-dark-text-secondary font-bold mb-8">
                   Ready to test these assumptions? Perform deep-dive research or pitch to our virtual board.
                 </p>
                 <div className="flex flex-wrap justify-center gap-4">
                   <Link to="/market-research" className="px-8 py-4 bg-white dark:bg-dark-card-bg rounded-2xl font-black text-xs uppercase tracking-widest shadow-lg hover:shadow-2xl transition-all">Research Trends</Link>
                   <Link to="/pitch-deck-assistant" className="px-8 py-4 bg-primary text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-lg hover:shadow-2xl transition-all">Draft Pitch Deck</Link>
                 </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default IdeaGenerator;