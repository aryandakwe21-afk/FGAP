import React, { useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import LoadingSpinner from '../components/LoadingSpinner';
import DownloadButton from '../components/DownloadButton';
import { generateCommandCenterInsights } from '../services/geminiService';
import { useNotification } from '../components/NotificationSystem';

interface CommandCenterProps {
  organizationProfile: any | null;
}

const formatMarkdownToHtml = (markdown: string): string => {
  if (!markdown) return '';
  let html = markdown.replace(/\*\*(.*?)\*\*/g, '<strong class="font-black text-slate-800 dark:text-white">$1</strong>');
  const blocks = html.split(/(?:\r?\n){2,}/); 
  let processedBlocks: string[] = [];
  blocks.forEach(block => {
    let currentBlock = block.trim();
    if (!currentBlock) return;
    if (currentBlock.startsWith('- ') || currentBlock.startsWith('* ')) {
      const listItems = currentBlock.split('\n').filter(line => line.startsWith('- ') || line.startsWith('* '));
      processedBlocks.push(`<ul class="list-disc ml-6 space-y-3 mb-6">${listItems.map(item => `<li class="text-slate-600 dark:text-slate-400 font-medium">${item.substring(2).trim()}</li>`).join('')}</ul>`);
    } else {
      processedBlocks.push(`<p class="mb-5 leading-relaxed text-slate-700 dark:text-slate-300 font-medium">${currentBlock.replace(/\n/g, '<br/>')}</p>`);
    }
  });
  return processedBlocks.join('\n');
};

const CommandCenter: React.FC<CommandCenterProps> = ({ organizationProfile }) => {
  const [activeTab, setActiveTab] = useState<'okr' | 'economics' | 'memo'>('okr');
  const [input, setInput] = useState('');
  const [output, setOutput] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { showNotification } = useNotification();

  const orgName = organizationProfile?.name || 'Venture';
  const industry = organizationProfile?.industry || 'Startup';

  const handleGenerate = async () => {
    if (!input.trim()) {
      showNotification('Please provide context for analysis.', 'warning');
      return;
    }
    setIsLoading(true);
    setOutput(null);
    try {
      const result = await generateCommandCenterInsights(activeTab, input, organizationProfile);
      setOutput(result);
      showNotification(`${activeTab.toUpperCase()} Strategy Synchronized.`, 'success');
    } catch (err: any) {
      showNotification(err.message, 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const getTabContent = () => {
    switch(activeTab) {
      case 'okr': return {
        title: "OKR Architect",
        desc: "Define measurable alignment for your scaling team.",
        placeholder: "Current growth priorities (e.g. Expand to Bangalore, Reduce Churn to 2%, Hire 5 Engineers)..."
      };
      case 'economics': return {
        title: "Economics Deep-Dive",
        desc: "Analyze LTV/CAC and scaling efficiency.",
        placeholder: "Current data: CAC estimate, Monthly Revenue per user, Avg. Retention months..."
      };
      case 'memo': return {
        title: "Executive Update",
        desc: "Synthesize progress for your board or team.",
        placeholder: "Major milestones this week, current blockers, runway status..."
      };
    }
  };

  const config = getTabContent();

  return (
    <div className="space-y-8 pb-32 animate-fadeIn max-w-5xl mx-auto">
      <Link to="/" className="inline-flex items-center text-slate-950 dark:text-white font-black hover:underline mb-2 group">
        <svg className="w-5 h-5 mr-2 group-hover:-translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}><path d="M15 19l-7-7 7-7" /></svg>
        Venture Dashboard
      </Link>

      <div className="bg-slate-950 p-12 rounded-[4rem] text-white shadow-3xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-white/5 rounded-full -mr-32 -mt-32 blur-3xl animate-pulse"></div>
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-8">
          <div className="space-y-4">
             <div className="flex items-center space-x-5">
               <div className="w-16 h-16 bg-white/10 rounded-3xl flex items-center justify-center text-4xl shadow-xl">🕹️</div>
               <div>
                 <h1 className="text-4xl font-black tracking-tight">Command Center</h1>
                 <span className="px-3 py-0.5 bg-indigo-500/20 text-indigo-400 text-[0.6rem] font-black uppercase tracking-widest rounded-full border border-indigo-500/30 mt-2 inline-block">Scaling Operations</span>
               </div>
             </div>
             <p className="text-xl text-slate-400 font-medium max-w-2xl">
               High-level operational intelligence for <span className="text-white font-black underline decoration-indigo-500">{orgName}</span>.
             </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-4 space-y-4">
           <h4 className="text-[0.65rem] font-black text-slate-400 uppercase tracking-[0.3em] ml-4">Command Modules</h4>
           <div className="flex flex-col gap-3">
             {(['okr', 'economics', 'memo'] as const).map(tab => (
               <button
                 key={tab}
                 onClick={() => { setActiveTab(tab); setOutput(null); setInput(''); }}
                 className={`p-6 rounded-[2.5rem] text-left transition-all border-2 active:scale-95 flex items-center justify-between ${
                   activeTab === tab 
                   ? 'bg-white border-slate-900 shadow-xl dark:bg-slate-900 dark:border-white' 
                   : 'bg-slate-50 border-transparent text-slate-400 hover:bg-white dark:bg-slate-900'
                 }`}
               >
                 <div className="space-y-1">
                    <div className={`text-xs font-black uppercase tracking-widest ${activeTab === tab ? 'text-indigo-600' : ''}`}>
                      {tab === 'okr' ? 'Alignment' : tab === 'economics' ? 'Efficiency' : 'Intelligence'}
                    </div>
                    <div className={`text-lg font-black tracking-tight ${activeTab === tab ? 'text-slate-900 dark:text-white' : ''}`}>
                      {tab === 'okr' ? 'OKR Architect' : tab === 'economics' ? 'Venture Pulse' : 'Board Brief'}
                    </div>
                 </div>
                 <div className={`w-10 h-10 rounded-2xl flex items-center justify-center text-xl ${activeTab === tab ? 'bg-indigo-50 dark:bg-indigo-950' : 'opacity-30'}`}>
                    {tab === 'okr' ? '🎯' : tab === 'economics' ? '📊' : '📜'}
                 </div>
               </button>
             ))}
           </div>
        </div>

        <div className="lg:col-span-8 space-y-8">
           <div className="bg-white p-10 rounded-[3.5rem] border border-slate-100 shadow-2xl dark:bg-slate-900 dark:border-slate-800 animate-slideUp">
              <div className="mb-10 space-y-2">
                 <h3 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">{config.title}</h3>
                 <p className="text-slate-500 font-medium">{config.desc}</p>
              </div>

              <div className="space-y-6">
                <div className="relative">
                   <textarea
                     className="w-full p-8 bg-slate-50 border-2 border-transparent focus:border-indigo-500 focus:bg-white outline-none rounded-[2.5rem] min-h-[200px] transition-all text-lg font-bold text-slate-800 dark:bg-slate-800 dark:text-white dark:border-slate-700 shadow-inner resize-none"
                     placeholder={config.placeholder}
                     value={input}
                     onChange={(e) => setInput(e.target.value)}
                   />
                </div>

                <button
                  onClick={handleGenerate}
                  disabled={isLoading}
                  className="w-full py-6 bg-slate-900 text-white rounded-[2rem] font-black text-xl hover:bg-black transition-all shadow-2xl active:scale-95 disabled:opacity-50 flex items-center justify-center space-x-4 dark:bg-indigo-600 dark:hover:bg-indigo-700"
                >
                  {isLoading ? (
                    <>
                      <div className="w-6 h-6 border-4 border-white/20 border-t-white rounded-full animate-spin"></div>
                      <span>Analyzing Strategy...</span>
                    </>
                  ) : (
                    <span>Synthesize {config.title}</span>
                  )}
                </button>
              </div>
           </div>

           {output && (
             <div className="bg-white p-12 rounded-[4rem] border-4 border-slate-50 shadow-3xl dark:bg-slate-900 dark:border-slate-800 animate-slideUp">
                <div className="flex items-center justify-between mb-12 border-b border-slate-50 dark:border-slate-800 pb-8">
                   <div className="space-y-1">
                      <span className="text-[0.7rem] font-black uppercase tracking-[0.3em] text-indigo-500">Executive Artifact</span>
                      <h4 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">Strategic Briefing</h4>
                   </div>
                   <DownloadButton content={output} filename={`command-center-${activeTab}.md`} label="Export Memo" />
                </div>
                
                <div 
                  className="prose prose-slate max-w-none dark:prose-invert" 
                  dangerouslySetInnerHTML={{ __html: formatMarkdownToHtml(output) }} 
                />

                <div className="mt-12 p-8 bg-slate-50 rounded-[2.5rem] border-2 border-dashed border-slate-200 dark:bg-slate-800 dark:border-slate-700 flex items-start space-x-6">
                   <span className="text-3xl">🧩</span>
                   <div className="space-y-1">
                      <h5 className="text-[0.65rem] font-black text-slate-400 uppercase tracking-widest">Next Operational Step</h5>
                      <p className="text-lg font-bold text-slate-700 dark:text-slate-300 italic leading-snug">
                        Share this brief with your core leadership team to align on Q3 scaling targets.
                      </p>
                   </div>
                </div>
             </div>
           )}
        </div>
      </div>

      <div className="pt-20 text-center opacity-30">
        <p className="text-[0.6rem] font-mono uppercase tracking-[0.4em]">Scaling Engine Pro v1.4 • Institutional Protocol Active</p>
      </div>
    </div>
  );
};

export default CommandCenter;