import React, { useState, useCallback, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import LoadingSpinner from '../components/LoadingSpinner';
import GroundingLinks from '../components/GroundingLinks';
import DownloadButton from '../components/DownloadButton';
import { generateRiskAudit, startChatSession, sendChatMessage } from '../services/geminiService';
import { useNotification } from '../components/NotificationSystem';
import { Chat } from '@google/genai';

interface VentureShieldProps {
  organizationProfile: any | null;
}

const formatMarkdownToHtml = (markdown: string): string => {
  if (!markdown) return '';
  let html = markdown.replace(/\*\*(.*?)\*\*/g, '<strong class="font-black text-rose-900 dark:text-rose-100">$1</strong>');
  
  html = html.replace(/\[CRITICAL\]/g, '<span class="px-2 py-0.5 bg-rose-500 text-white rounded text-[0.6rem] font-black uppercase mr-2 shadow-sm">CRITICAL</span>');
  html = html.replace(/\[WARNING\]/g, '<span class="px-2 py-0.5 bg-amber-500 text-white rounded text-[0.6rem] font-black uppercase mr-2 shadow-sm">WARNING</span>');
  html = html.replace(/\[INFO\]/g, '<span class="px-2 py-0.5 bg-blue-500 text-white rounded text-[0.6rem] font-black uppercase mr-2 shadow-sm">INFO</span>');

  const blocks = html.split(/(?:\r?\n){2,}/); 
  let processedBlocks: string[] = [];
  blocks.forEach(block => {
    let currentBlock = block.trim();
    if (!currentBlock) return;
    if (currentBlock.startsWith('- ') || currentBlock.startsWith('* ')) {
      const listItems = currentBlock.split('\n').filter(line => line.startsWith('- ') || line.startsWith('* '));
      processedBlocks.push(`<ul class="list-disc ml-6 space-y-4 mb-8">${listItems.map(item => `<li class="text-slate-600 dark:text-slate-400 font-medium leading-relaxed">${item.substring(2).trim()}</li>`).join('')}</ul>`);
    } else {
      processedBlocks.push(`<p class="mb-6 leading-relaxed text-slate-700 dark:text-slate-300 font-medium text-lg">${currentBlock.replace(/\n/g, '<br/>')}</p>`);
    }
  });
  return processedBlocks.join('\n');
};

const VentureShield: React.FC<VentureShieldProps> = ({ organizationProfile }) => {
  const [scenario, setScenario] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [output, setOutput] = useState<{ text: string, links: any[] } | null>(null);
  const { showNotification } = useNotification();

  // Chat State
  const [chatMessages, setChatMessages] = useState<{role: 'user' | 'model', content: string}[]>([]);
  const [chatInput, setChatInput] = useState('');
  const [isChatLoading, setIsChatLoading] = useState(false);
  const chatSessionRef = useRef<Chat | null>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);

  const orgName = organizationProfile?.name || 'Venture';

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages]);

  const handleAudit = async (overrideScenario?: string) => {
    const finalScenario = overrideScenario || scenario;
    if (!finalScenario.trim()) {
      showNotification('Describe your crisis for immediate briefing.', 'warning');
      return;
    }
    setIsLoading(true);
    setOutput(null);
    setChatMessages([]);
    chatSessionRef.current = null;

    try {
      const result = await generateRiskAudit(finalScenario, organizationProfile);
      setOutput(result);
      showNotification(`Defense protocol activated.`, 'success');
      
      chatSessionRef.current = startChatSession(
        [{ role: 'model', content: result.text }],
        organizationProfile,
        `You are the Senior Risk Defense AI. A crisis is happening at ${orgName}. Refine the immediate shield and counter-strategy. Be blunt, direct, and focused on neutralizing the threat.`
      );
    } catch (err: any) {
      showNotification(err.message, 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleChatSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim() || !chatSessionRef.current || isChatLoading) return;
    const userMessage = chatInput;
    setChatMessages(prev => [...prev, { role: 'user', content: userMessage }]);
    setChatInput('');
    setIsChatLoading(true);
    try {
      let fullResponse = '';
      const stream = sendChatMessage(chatSessionRef.current, userMessage);
      setChatMessages(prev => [...prev, { role: 'model', content: '' }]);
      for await (const chunk of stream) {
        if (chunk.text) {
          fullResponse += chunk.text;
          setChatMessages(prev => {
            const newMessages = [...prev];
            newMessages[newMessages.length - 1].content = fullResponse;
            return newMessages;
          });
        }
      }
    } catch (err: any) {
      showNotification(err.message, 'error');
    } finally {
      setIsChatLoading(false);
    }
  };

  const threatPresets = [
    { label: "Legal Notice", icon: "⚖️", text: "We just received a legal notice regarding IP infringement or vendor dispute." },
    { label: "Cash Crunch", icon: "💸", text: "Runway is under 3 months and expected revenue is delayed." },
    { label: "PR Crisis", icon: "📢", text: "Social media backlash or negative press regarding our service quality." },
    { label: "Data Leak", icon: "🔓", text: "Suspected data breach or critical technical vulnerability exposed." }
  ];

  return (
    <div className="space-y-8 pb-32 animate-fadeIn max-w-5xl mx-auto px-4">
      <Link to="/" className="inline-flex items-center text-slate-800 dark:text-slate-200 font-black hover:underline mb-2 group">
        <svg className="w-5 h-5 mr-2 group-hover:-translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}><path d="M15 19l-7-7 7-7" /></svg>
        Dashboard
      </Link>

      <div className="bg-slate-950 p-12 rounded-[4rem] text-white shadow-3xl relative overflow-hidden border-4 border-rose-500/20">
        <div className="absolute top-0 right-0 w-80 h-80 bg-rose-500/10 rounded-full blur-3xl animate-pulse"></div>
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-8">
          <div className="space-y-4">
             <div className="flex items-center space-x-6">
               <div className="w-20 h-20 bg-rose-500/20 rounded-3xl flex items-center justify-center text-5xl shadow-inner">🛡️</div>
               <div>
                 <h1 className="text-4xl font-black tracking-tight uppercase">Venture Shield</h1>
                 <span className="text-[0.6rem] font-black uppercase tracking-[0.3em] bg-rose-600 px-3 py-1 rounded-full mt-2 inline-block">Panic Mode Ready</span>
               </div>
             </div>
             <p className="text-xl font-medium opacity-90 max-w-2xl">
               Immediate defensive intelligence for <span className="font-black text-rose-100 underline decoration-rose-500">{orgName}</span>. Select your threat below.
             </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-5">
           <div className="bg-white p-10 rounded-[3rem] shadow-xl border border-gray-100 dark:bg-dark-card-bg dark:border-dark-gray-800">
              <h3 className="text-2xl font-black mb-8 flex items-center"><span className="mr-3">🚨</span> Urgent Threats</h3>
              
              <div className="mb-8 space-y-4">
                <div className="grid grid-cols-2 gap-3">
                   {threatPresets.map((p, i) => (
                     <button key={i} onClick={() => { setScenario(p.text); handleAudit(p.text); }} className="p-5 bg-rose-50 border-2 border-rose-100 rounded-3xl text-xs font-black text-rose-700 hover:bg-rose-100 hover:border-rose-300 transition-all flex flex-col items-center shadow-sm active:scale-95">
                        <span className="text-3xl mb-2">{p.icon}</span>
                        {p.label}
                     </button>
                   ))}
                </div>
              </div>

              <div className="space-y-6">
                 <div className="text-[0.6rem] font-black uppercase text-gray-400 ml-2 mb-2">Or Describe Specific Situation</div>
                 <textarea 
                   className="w-full p-6 bg-gray-50 border-2 border-transparent focus:border-rose-600 rounded-[2rem] outline-none font-bold text-lg resize-none shadow-inner"
                   rows={3}
                   placeholder="e.g. 'Key competitor just poached our CTO'..."
                   value={scenario}
                   onChange={e => setScenario(e.target.value)}
                 />
                 <button onClick={() => handleAudit()} disabled={isLoading} className="w-full py-5 bg-slate-900 text-white font-black rounded-2xl shadow-xl hover:bg-black transition-all active:scale-95 disabled:opacity-50 flex items-center justify-center space-x-3">
                   {isLoading ? <LoadingSpinner /> : <span>Activate Defense Protocol</span>}
                 </button>
              </div>
           </div>
        </div>

        <div className="lg:col-span-7 space-y-8">
           {output ? (
             <div className="space-y-8 animate-slideUp">
                <div className="bg-white p-10 rounded-[3.5rem] shadow-2xl border-4 border-rose-50">
                  <div className="flex items-center justify-between mb-10 border-b pb-6">
                    <h4 className="text-2xl font-black text-slate-900 uppercase tracking-tighter">Response Briefing</h4>
                    <DownloadButton content={output.text} filename="defense-protocol.md" label="Save" />
                  </div>
                  <div className="prose prose-slate max-w-none mb-10" dangerouslySetInnerHTML={{ __html: formatMarkdownToHtml(output.text) }} />
                  <GroundingLinks links={output.links} />
                </div>

                <div className="bg-slate-900 rounded-[3rem] overflow-hidden shadow-2xl border-2 border-rose-500/30">
                  <div className="p-6 bg-rose-950/40 border-b border-white/5 flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                       <div className="w-2 h-2 bg-rose-500 rounded-full animate-ping"></div>
                       <h4 className="text-white font-black text-xs uppercase tracking-widest">Tactical Defense Line</h4>
                    </div>
                  </div>
                  <div className="h-[250px] overflow-y-auto p-8 space-y-6 bg-black/20">
                    {chatMessages.length === 0 && <p className="text-gray-500 text-center font-bold">Ask for specific legal wording, insurance advice, or hiring pivots.</p>}
                    {chatMessages.map((msg, i) => (
                      <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                        <div className={`max-w-[85%] p-5 rounded-2xl ${msg.role === 'user' ? 'bg-rose-700 text-white' : 'bg-slate-800 text-slate-200 border border-slate-700'}`}>
                           <div dangerouslySetInnerHTML={{ __html: formatMarkdownToHtml(msg.content) }} />
                        </div>
                      </div>
                    ))}
                    {isChatLoading && <div className="text-rose-400 animate-pulse text-xs font-black">AI is calculating...</div>}
                    <div ref={chatEndRef} />
                  </div>
                  <form onSubmit={handleChatSubmit} className="p-4 flex gap-3">
                    <input type="text" className="flex-grow p-4 bg-slate-800 border-none rounded-2xl text-white font-bold outline-none" placeholder="Counter-move idea..." value={chatInput} onChange={e => setChatInput(e.target.value)} />
                    <button type="submit" className="p-4 bg-rose-600 text-white rounded-2xl"><svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}><path d="M5 12h14M12 5l7 7-7 7" /></svg></button>
                  </form>
                </div>
             </div>
           ) : (
             <div className="h-full min-h-[500px] flex flex-col items-center justify-center bg-gray-50 rounded-[4rem] border-4 border-dashed border-gray-100 dark:bg-dark-gray-800 dark:border-dark-gray-700 p-12 text-center">
                <div className="text-[10rem] mb-10 opacity-20 grayscale">🛡️</div>
                <h3 className="text-3xl font-black text-gray-300 uppercase tracking-tight">System Armed</h3>
                <p className="text-gray-400 font-bold max-w-sm mt-4">Growth creates friction. Established ventures attract heat. Venture Shield is your first line of strategic response.</p>
             </div>
           )}
        </div>
      </div>
    </div>
  );
};

export default VentureShield;