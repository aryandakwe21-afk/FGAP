import React, { useState, useCallback, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import LoadingSpinner from '../components/LoadingSpinner';
import DownloadButton from '../components/DownloadButton';
import { generateGrowthPulse, startChatSession, sendChatMessage } from '../services/geminiService';
import { useNotification } from '../components/NotificationSystem';
import { Chat } from '@google/genai';

interface GrowthPulseProps {
  organizationProfile: any | null;
}

const formatMarkdownToHtml = (markdown: string): string => {
  if (!markdown) return '';
  let html = markdown.replace(/\*\*(.*?)\*\*/g, '<strong class="font-black text-slate-900 dark:text-white">$1</strong>');
  
  // Health Status Badges
  html = html.replace(/HEALTH STATUS: HEALTHY/g, '<div class="inline-flex items-center px-4 py-2 bg-emerald-500 text-white rounded-2xl text-xs font-black mb-8 shadow-lg shadow-emerald-200">HEALTH STATUS: STABLE & HEALTHY</div>');
  html = html.replace(/HEALTH STATUS: OVERHEATED/g, '<div class="inline-flex items-center px-4 py-2 bg-rose-500 text-white rounded-2xl text-xs font-black mb-8 shadow-lg shadow-rose-200">HEALTH STATUS: OVERHEATED / RISKY</div>');
  html = html.replace(/HEALTH STATUS: STAGNANT/g, '<div class="inline-flex items-center px-4 py-2 bg-amber-500 text-white rounded-2xl text-xs font-black mb-8 shadow-lg shadow-amber-200">HEALTH STATUS: STAGNANT / STALLED</div>');

  // Headers
  html = html.replace(/### (.*?)$/gm, '<h3 class="text-xl font-black text-slate-800 dark:text-slate-100 mt-8 mb-4 border-l-4 border-indigo-500 pl-4">$1</h3>');

  const blocks = html.split(/(?:\r?\n){2,}/); 
  let processedBlocks: string[] = [];
  blocks.forEach(block => {
    let currentBlock = block.trim();
    if (!currentBlock) return;
    if (currentBlock.startsWith('- ') || currentBlock.startsWith('* ')) {
      const listItems = currentBlock.split('\n').filter(line => line.startsWith('- ') || line.startsWith('* '));
      processedBlocks.push(`<ul class="list-disc ml-6 space-y-4 mb-8">${listItems.map(item => `<li class="text-slate-600 dark:text-slate-400 font-medium leading-relaxed">${item.substring(2).trim()}</li>`).join('')}</ul>`);
    } else if (!currentBlock.includes('HEALTH STATUS:')) {
      processedBlocks.push(`<p class="mb-6 leading-relaxed text-slate-700 dark:text-slate-300 font-medium text-lg">${currentBlock.replace(/\n/g, '<br/>')}</p>`);
    } else {
        processedBlocks.push(currentBlock);
    }
  });
  return processedBlocks.join('\n');
};

const GrowthPulse: React.FC<GrowthPulseProps> = ({ organizationProfile }) => {
  const [context, setContext] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [output, setOutput] = useState<string | null>(null);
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

  const handleDiagnose = async (overrideContext?: string) => {
    const finalContext = overrideContext || context;
    if (!finalContext.trim()) {
      showNotification('Choose a symptom to begin the diagnostic.', 'warning');
      return;
    }
    setIsLoading(true);
    setOutput(null);
    setChatMessages([]);
    chatSessionRef.current = null;

    try {
      const result = await generateGrowthPulse(finalContext, organizationProfile);
      setOutput(result);
      showNotification(`Diagnostic complete. Reviewing vitals.`, 'success');
      
      chatSessionRef.current = startChatSession(
        [{ role: 'model', content: result }],
        organizationProfile,
        `You are the Senior Strategy Auditor for ${orgName}. You just provided a Health Report. Help the founder refine the 'Prescription' or analyze specific cost-reduction areas.`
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

  const symptoms = [
    { label: "High Burn", icon: "🔥", text: "Burn is increasing significantly, but revenue or user growth is trailing behind." },
    { label: "User Slump", icon: "📉", text: "Organic growth has plateaued and CAC is becoming prohibitively expensive." },
    { label: "Team Friction", icon: "😫", text: "Operational chaos is high, turnover is increasing, and founders are in every meeting." },
    { label: "Quality Dip", icon: "⚠️", text: "Product bugs are increasing and support response times are slipping as we scale." }
  ];

  return (
    <div className="space-y-8 pb-32 animate-fadeIn max-w-5xl mx-auto px-4">
      <Link to="/" className="inline-flex items-center text-emerald-800 dark:text-emerald-200 font-black hover:underline mb-2 group">
        <svg className="w-5 h-5 mr-2 group-hover:-translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}><path d="M15 19l-7-7 7-7" /></svg>
        Dashboard
      </Link>

      <div className="bg-emerald-600 p-12 rounded-[4rem] text-white shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-white/10 rounded-full blur-3xl animate-pulse"></div>
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-8">
          <div className="space-y-4">
             <div className="flex items-center space-x-6">
               <div className="w-20 h-20 bg-white/20 rounded-3xl flex items-center justify-center text-5xl">🩺</div>
               <div>
                 <h1 className="text-4xl font-black tracking-tight">Venture Health Check</h1>
                 <span className="text-[0.6rem] font-black uppercase tracking-widest bg-emerald-400/30 px-3 py-1 rounded-full mt-2 inline-block border border-white/20">Executive Diagnostic</span>
               </div>
             </div>
             <p className="text-xl font-medium opacity-90 max-w-2xl leading-relaxed">
               Is <span className="font-black underline decoration-white/40">{orgName}</span> healthy? Let's analyze your scaling symptoms.
             </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-5">
           <div className="bg-white p-10 rounded-[3rem] shadow-xl border border-gray-100 dark:bg-dark-card-bg dark:border-dark-gray-800">
              <h3 className="text-2xl font-black mb-8 flex items-center"><span className="mr-3">🚩</span> Select Symptoms</h3>
              
              <div className="mb-10 grid grid-cols-2 gap-4">
                 {symptoms.map((s, i) => (
                   <button 
                     key={i} 
                     onClick={() => { setContext(s.text); handleDiagnose(s.text); }} 
                     className="p-6 bg-emerald-50 border-2 border-emerald-100 rounded-[2rem] text-xs font-black text-emerald-700 hover:bg-emerald-100 transition-all flex flex-col items-center shadow-sm active:scale-95 group"
                   >
                      <span className="text-4xl mb-3 group-hover:scale-110 transition-transform">{s.icon}</span>
                      {s.label}
                   </button>
                 ))}
              </div>

              <div className="space-y-6">
                 <div className="text-[0.6rem] font-black uppercase text-gray-400 ml-2 mb-2">Or Describe Custom Observation</div>
                 <textarea 
                   className="w-full p-6 bg-gray-50 border-2 border-transparent focus:border-emerald-600 rounded-[2rem] outline-none font-bold text-lg shadow-inner resize-none"
                   rows={3}
                   placeholder="e.g. 'Growth is fine but we are losing too many seniors'..."
                   value={context}
                   onChange={e => setContext(e.target.value)}
                 />
                 <button onClick={() => handleDiagnose()} disabled={isLoading} className="w-full py-5 bg-emerald-600 text-white font-black rounded-2xl shadow-xl hover:bg-emerald-700 transition-all active:scale-95 disabled:opacity-50 flex items-center justify-center space-x-3">
                   {isLoading ? <LoadingSpinner /> : <span>Start Minute Diagnostic</span>}
                 </button>
              </div>
           </div>
        </div>

        <div className="lg:col-span-7 space-y-8">
           {output ? (
             <div className="space-y-8 animate-slideUp">
                <div className="bg-white p-10 md:p-14 rounded-[4rem] shadow-2xl border-4 border-emerald-50 dark:bg-dark-card-bg dark:border-dark-gray-800">
                  <div className="flex items-center justify-between mb-10 border-b pb-6 dark:border-dark-gray-700">
                    <h4 className="text-2xl font-black text-emerald-600 uppercase tracking-tighter">Venture Health Report</h4>
                    <DownloadButton content={output} filename="venture-health-report.md" label="Save" />
                  </div>
                  <div className="prose prose-indigo max-w-none mb-10" dangerouslySetInnerHTML={{ __html: formatMarkdownToHtml(output) }} />
                </div>

                <div className="bg-slate-900 rounded-[3rem] overflow-hidden shadow-2xl border-2 border-emerald-500/20">
                  <div className="p-6 bg-emerald-950/40 border-b border-white/5 flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                       <div className="w-2 h-2 bg-emerald-500 rounded-full animate-ping"></div>
                       <h4 className="text-white font-black text-xs uppercase tracking-widest">Growth Consultation Unit</h4>
                    </div>
                  </div>
                  <div className="h-[300px] overflow-y-auto p-8 space-y-6 bg-black/20 custom-scrollbar">
                    {chatMessages.length === 0 && <p className="text-gray-400 text-center font-bold text-sm">Ask for specific cost-saving measures or team restructure advice.</p>}
                    {chatMessages.map((msg, i) => (
                      <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                        <div className={`max-w-[85%] p-5 rounded-2xl ${msg.role === 'user' ? 'bg-emerald-600 text-white shadow-lg' : 'bg-slate-800 text-white border border-slate-700'}`}>
                           <div dangerouslySetInnerHTML={{ __html: formatMarkdownToHtml(msg.content) }} />
                        </div>
                      </div>
                    ))}
                    {isChatLoading && <div className="text-emerald-400 animate-pulse text-[0.6rem] font-black uppercase tracking-widest text-center mt-4">Auditor is analyzing...</div>}
                    <div ref={chatEndRef} />
                  </div>
                  <form onSubmit={handleChatSubmit} className="p-4 flex gap-3 bg-black/40">
                    <input type="text" className="flex-grow p-4 bg-slate-800 border-none rounded-2xl text-white font-bold outline-none placeholder:text-slate-500" placeholder="Ask follow-up..." value={chatInput} onChange={e => setChatInput(e.target.value)} />
                    <button type="submit" className="p-4 bg-emerald-600 text-white rounded-2xl hover:bg-emerald-500 transition-colors"><svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}><path d="M5 12h14M12 5l7 7-7 7" /></svg></button>
                  </form>
                </div>
             </div>
           ) : (
             <div className="h-full min-h-[500px] flex flex-col items-center justify-center bg-gray-50 rounded-[4rem] border-4 border-dashed border-gray-100 dark:bg-dark-gray-800/50 dark:border-dark-gray-700 p-12 text-center transition-all">
                <div className="text-[10rem] mb-10 opacity-10 grayscale group-hover:opacity-20 transition-opacity">📈</div>
                <h3 className="text-3xl font-black text-gray-300 dark:text-dark-gray-600 uppercase tracking-tight">Awaiting Symptoms</h3>
                <p className="text-gray-400 dark:text-dark-gray-500 font-bold max-w-sm mt-4 leading-relaxed">
                  Scale creates friction. Check your venture vitals to ensure you're not outgrowing your foundation. Select a symptom on the left to begin.
                </p>
             </div>
           )}
        </div>
      </div>
      
      <div className="pt-20 text-center opacity-30">
        <p className="text-[0.6rem] font-mono uppercase tracking-[0.6em]">Audit Logic v4.0 • Node IN-72 SECURE</p>
      </div>
    </div>
  );
};

export default GrowthPulse;