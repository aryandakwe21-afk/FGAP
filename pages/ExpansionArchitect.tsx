import React, { useState, useCallback, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import LoadingSpinner from '../components/LoadingSpinner';
import DownloadButton from '../components/DownloadButton';
import { generateScalingPlaybook, startChatSession, sendChatMessage } from '../services/geminiService';
import { useNotification } from '../components/NotificationSystem';
import { Chat } from '@google/genai';

interface ExpansionArchitectProps {
  organizationProfile: any | null;
}

const formatMarkdownToHtml = (markdown: string): string => {
  if (!markdown) return '';
  let html = markdown.replace(/\*\*(.*?)\*\*/g, '<strong class="font-black text-indigo-900 dark:text-indigo-100">$1</strong>');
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

const ExpansionArchitect: React.FC<ExpansionArchitectProps> = ({ organizationProfile }) => {
  const [activeTab, setActiveTab] = useState<'leadership' | 'efficiency' | 'retention'>('leadership');
  const [input, setInput] = useState('');
  const [output, setOutput] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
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

  const handleGenerate = async (overrideInput?: string) => {
    const finalInput = overrideInput || input;
    if (!finalInput.trim()) {
      showNotification('Choose a pain point to generate a blueprint.', 'warning');
      return;
    }
    setIsLoading(true);
    setOutput(null);
    setChatMessages([]);
    chatSessionRef.current = null;

    try {
      const result = await generateScalingPlaybook(activeTab, finalInput, organizationProfile);
      setOutput(result);
      showNotification(`Scaling Strategy Synchronized.`, 'success');
      
      chatSessionRef.current = startChatSession(
        [{ role: 'model', content: result }],
        organizationProfile,
        `You are the Scale-Up Architect. Refine the plan for ${orgName}. Focus on quick execution and local software tools.`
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

  const getTabContent = () => {
    switch(activeTab) {
      case 'leadership': return {
        title: "Scale Hiring",
        desc: "Who do you need to hire right now to stop doing everything yourself?",
        placeholder: "Team size? Which role is missing most?",
        presets: [
          { label: "VP of Sales", icon: "🤝", text: "Need someone to own revenue." },
          { label: "Tech Lead", icon: "💻", text: "Product is breaking too often." },
          { label: "Ops Manager", icon: "⚙️", text: "Daily chaos is high." }
        ]
      };
      case 'efficiency': return {
        title: "Fix Bottlenecks",
        desc: "What manual work is killing your productivity?",
        placeholder: "What process is manual today?",
        presets: [
          { label: "Onboarding Lag", icon: "⏳", text: "New users take too long." },
          { label: "Inventory Chaos", icon: "📦", text: "Manual stock tracking." },
          { label: "Support Overload", icon: "🎧", text: "WhatsApp is exploding." }
        ]
      };
      case 'retention': return {
        title: "Plug the Leaks",
        desc: "Why are users leaving? Let's fix the 'Leaky Bucket'.",
        placeholder: "Major reason for churn?",
        presets: [
          { label: "Ghost Users", icon: "👻", text: "Sign up but never return." },
          { label: "Price Sensitivity", icon: "💸", text: "Leaving for discounts." },
          { label: "Missing Features", icon: "🛠️", text: "Leaving for competitors." }
        ]
      };
    }
  };

  const config = getTabContent();

  return (
    <div className="space-y-8 pb-32 animate-fadeIn max-w-5xl mx-auto px-4">
      <Link to="/" className="inline-flex items-center text-indigo-800 dark:text-indigo-200 font-black hover:underline mb-2 group">
        <svg className="w-5 h-5 mr-2 group-hover:-translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}><path d="M15 19l-7-7 7-7" /></svg>
        Dashboard
      </Link>

      <div className="bg-indigo-600 p-12 rounded-[4rem] text-white shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-white/10 rounded-full -mr-32 -mt-32 blur-3xl"></div>
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-8">
          <div className="space-y-4">
             <div className="flex items-center space-x-6">
               <div className="w-20 h-20 bg-white/20 rounded-3xl flex items-center justify-center text-5xl">📐</div>
               <div>
                 <h1 className="text-4xl font-black tracking-tight">Scale-Up Blueprint</h1>
                 <span className="text-xs font-bold uppercase tracking-widest bg-white/20 px-3 py-1 rounded-full mt-2 inline-block">Growth Accelerator</span>
               </div>
             </div>
             <p className="text-xl font-medium opacity-90 max-w-2xl">
               Simplifying the complex journey of scaling <span className="font-black underline decoration-white/40">{orgName}</span>.
             </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-4 space-y-4">
           <h4 className="text-[0.6rem] font-black text-gray-400 uppercase tracking-widest ml-4">What's breaking?</h4>
           <div className="flex flex-col gap-3">
             {(['leadership', 'efficiency', 'retention'] as const).map(tab => (
               <button
                 key={tab}
                 onClick={() => { setActiveTab(tab); setOutput(null); setInput(''); setChatMessages([]); }}
                 className={`p-6 rounded-3xl text-left transition-all border-2 flex items-center justify-between ${
                   activeTab === tab ? 'bg-white border-indigo-600 shadow-xl' : 'bg-gray-50 border-transparent text-gray-400 hover:bg-white'
                 }`}
               >
                 <div className="font-black text-lg">{tab === 'leadership' ? 'People' : tab === 'efficiency' ? 'Operations' : 'Retention'}</div>
                 <span className="text-2xl">{tab === 'leadership' ? '👥' : tab === 'efficiency' ? '⚙️' : '🪣'}</span>
               </button>
             ))}
           </div>
        </div>

        <div className="lg:col-span-8 space-y-8">
           <div className="bg-white p-10 rounded-[3rem] shadow-xl border border-gray-100">
              <h3 className="text-2xl font-black mb-2">{config.title}</h3>
              <p className="text-gray-500 font-medium mb-8">{config.desc}</p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-8">
                {config.presets.map((p, i) => (
                  <button key={i} onClick={() => { setInput(p.text); handleGenerate(p.text); }} className="p-4 bg-indigo-50 border border-indigo-100 rounded-2xl text-xs font-black text-indigo-700 hover:bg-indigo-100 transition-all flex flex-col items-center">
                    <span className="text-2xl mb-1">{p.icon}</span>
                    {p.label}
                  </button>
                ))}
              </div>

              <div className="relative">
                 <textarea
                   className="w-full p-6 bg-gray-50 border-2 border-transparent focus:border-indigo-600 outline-none rounded-3xl min-h-[120px] font-bold text-lg mb-6"
                   placeholder={config.placeholder}
                   value={input}
                   onChange={(e) => setInput(e.target.value)}
                 />
              </div>

              <button onClick={() => handleGenerate()} disabled={isLoading} className="w-full py-5 bg-indigo-600 text-white font-black rounded-2xl shadow-xl hover:bg-indigo-700 active:scale-95 disabled:opacity-50">
                {isLoading ? 'Architecting...' : 'Get Immediate Blueprint'}
              </button>
           </div>

           {output && (
             <div className="space-y-8">
               <div className="bg-white p-10 rounded-[3.5rem] shadow-2xl border-4 border-indigo-50">
                  <div className="flex justify-between items-center mb-8 border-b pb-6">
                    <h4 className="text-2xl font-black text-indigo-600 uppercase tracking-tighter">Your Blueprint</h4>
                    <DownloadButton content={output} filename="blueprint.md" label="Save" />
                  </div>
                  <div className="prose prose-indigo max-w-none" dangerouslySetInnerHTML={{ __html: formatMarkdownToHtml(output) }} />
               </div>

               <div className="bg-slate-900 rounded-[3rem] overflow-hidden shadow-2xl">
                  <div className="p-6 bg-indigo-900/20 border-b border-white/5 flex items-center justify-between">
                    <h4 className="text-white font-black text-sm uppercase tracking-widest">Refinement Terminal</h4>
                  </div>
                  <div className="h-[300px] overflow-y-auto p-8 space-y-6 custom-scrollbar bg-black/20">
                    {chatMessages.length === 0 && <p className="text-gray-500 text-center font-bold">Ask for hiring templates, tool links, or specific SOPs.</p>}
                    {chatMessages.map((msg, i) => (
                      <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                        <div className={`max-w-[85%] p-5 rounded-2xl ${msg.role === 'user' ? 'bg-indigo-600 text-white' : 'bg-slate-800 text-white border border-slate-700'}`}>
                           <div dangerouslySetInnerHTML={{ __html: formatMarkdownToHtml(msg.content) }} />
                        </div>
                      </div>
                    ))}
                    {isChatLoading && <div className="text-indigo-400 animate-pulse text-xs font-black">AI is typing...</div>}
                    <div ref={chatEndRef} />
                  </div>
                  <form onSubmit={handleChatSubmit} className="p-4 flex gap-3">
                    <input type="text" className="flex-grow p-4 bg-slate-800 border-none rounded-2xl text-white font-bold outline-none" placeholder="Dig deeper..." value={chatInput} onChange={e => setChatInput(e.target.value)} />
                    <button type="submit" className="p-4 bg-indigo-600 text-white rounded-2xl"><svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}><path d="M5 12h14M12 5l7 7-7 7" /></svg></button>
                  </form>
               </div>
             </div>
           )}
        </div>
      </div>
    </div>
  );
};

export default ExpansionArchitect;