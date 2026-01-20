import React, { useState, useMemo, useCallback, useEffect } from 'react';
import { Link } from 'react-router-dom';
import LoadingSpinner from '../components/LoadingSpinner';
import GroundingLinks from '../components/GroundingLinks';
import DownloadButton from '../components/DownloadButton';
import { getIndustryMasterclassData, generateStrategyFramework, generateCaseStudies } from '../services/geminiService';
import { useNotification } from '../components/NotificationSystem';

interface LearningHubProps {
  organizationProfile: any | null;
}

const formatMarkdownToHtml = (markdown: string): string => {
  if (!markdown) return '';
  let html: string = markdown; 
  html = html.replace(/\*\*(.*?)\*\*/g, '<span class="font-bold text-amber-600">$1</span>');
  html = html.replace(/\*(.*?)\*/g, '<em>$1</em>');
  
  const blocks = html.split(/(?:\r?\n){2,}/); 
  let processedBlocks: string[] = [];
  blocks.forEach(block => {
    let currentBlock = block.trim();
    if (!currentBlock) return;
    if (currentBlock.startsWith('### ')) {
      processedBlocks.push(`<h3 class="text-xl font-black text-text-primary mt-8 mb-4 border-l-4 border-amber-500 pl-4">${currentBlock.substring(4)}</h3>`);
    } else if (currentBlock.startsWith('## ')) {
      processedBlocks.push(`<h2 class="text-3xl font-black text-text-primary mt-12 mb-6 tracking-tight">${currentBlock.substring(3)}</h2>`);
    } else if (currentBlock.startsWith('# ')) {
      processedBlocks.push(`<h1 class="text-4xl font-black text-text-primary mt-14 mb-8 tracking-tighter">${currentBlock.substring(2)}</h1>`);
    } else if (currentBlock.startsWith('- ')) {
      const listItems = currentBlock.split('\n').filter(line => line.startsWith('- '));
      processedBlocks.push(`<ul class="space-y-3 mb-8">${listItems.map(item => `<li class="flex items-start text-text-secondary font-medium"><span class="text-amber-500 mr-3 mt-1.5 w-1.5 h-1.5 rounded-full bg-amber-500 flex-shrink-0"></span>${item.substring(2).trim()}</li>`).join('')}</ul>`);
    } else {
      processedBlocks.push(`<p class="text-text-secondary leading-relaxed mb-6 text-lg">${currentBlock.replace(/\n/g, '<br/>')}</p>`);
    }
  });
  return processedBlocks.join('\n');
};

// Utility to ensure text is "star-free" and clean
const cleanText = (text: string): string => {
  if (!text) return '';
  return text.replace(/\*/g, '').trim();
};

const SimpleCard: React.FC<{ title: string; desc: string; icon: string; onClick: () => void }> = ({ title, desc, icon, onClick }) => (
  <button 
    onClick={onClick}
    className="group flex flex-col p-8 bg-white border border-gray-200 rounded-[2rem] text-left hover:border-amber-500 hover:shadow-xl transition-all duration-300 active:scale-95 dark:bg-dark-card-bg dark:border-dark-gray-800"
  >
    <div className="w-14 h-14 rounded-2xl bg-gray-50 flex items-center justify-center text-3xl mb-8 group-hover:bg-amber-50 transition-colors dark:bg-dark-gray-800 dark:group-hover:bg-amber-900/20">
      {icon}
    </div>
    <h3 className="text-xl font-black text-text-primary dark:text-dark-text-primary mb-2 group-hover:text-amber-600 transition-colors">{title}</h3>
    <p className="text-sm text-text-secondary dark:text-dark-text-secondary font-medium leading-relaxed">{desc}</p>
    <div className="mt-8 pt-6 border-t border-gray-50 dark:border-dark-gray-800 flex items-center text-[0.65rem] font-black uppercase tracking-[0.2em] text-gray-400 group-hover:text-amber-500">
      Launch Session
      <svg className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M9 5l7 7-7 7" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round"/></svg>
    </div>
  </button>
);

const LearningHub: React.FC<LearningHubProps> = ({ organizationProfile }) => {
  const [view, setView] = useState<'hub' | 'masterclass' | 'archives' | 'studio'>('hub');
  const [activeFramework, setActiveFramework] = useState<'swot' | 'pulse' | 'roadmap' | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [masterclassData, setMasterclassData] = useState<any>(null);
  const [cases, setCases] = useState<any[]>([]);
  const [frameworkData, setFrameworkData] = useState<any>(null);
  const { showNotification } = useNotification();

  const industry = organizationProfile?.industry || 'Startup';
  const orgName = organizationProfile?.name || 'your venture';

  const loadMasterclass = useCallback(async () => {
    setIsLoading(true); setView('masterclass');
    try {
      const res = await getIndustryMasterclassData(industry, orgName);
      setMasterclassData(res);
      showNotification("Sector deep-dive unlocked.", "success");
    } catch (e) { setView('hub'); } finally { setIsLoading(false); }
  }, [industry, orgName, showNotification]);

  const loadArchives = useCallback(async () => {
    setIsLoading(true); setView('archives');
    try {
      const res = await generateCaseStudies(industry, orgName);
      setCases(res);
      showNotification("Success archives retrieved.", "success");
    } catch (e) { setView('hub'); } finally { setIsLoading(false); }
  }, [industry, orgName, showNotification]);

  const handleLoadMoreCases = async () => {
    setIsLoadingMore(true);
    try {
      const moreCases = await generateCaseStudies(industry, orgName);
      setCases(prev => [...prev, ...moreCases]);
      showNotification("Additional success benchmarks analyzed.", "success");
    } catch (e) {
      showNotification("Failed to retrieve further archives.", "error");
    } finally {
      setIsLoadingMore(false);
    }
  };

  const loadFramework = useCallback(async (type: any) => {
    setIsLoading(true); setActiveFramework(type);
    setFrameworkData(null);
    try {
      const res = await generateStrategyFramework(type, organizationProfile);
      setFrameworkData(res);
      showNotification(`${type.toUpperCase()} framework generated.`, "success");
    } catch (e) { 
      setActiveFramework(null); 
      showNotification("Failed to generate framework.", "error");
    } finally { setIsLoading(false); }
  }, [organizationProfile, showNotification]);

  if (view === 'masterclass') {
    return (
      <div className="max-w-4xl mx-auto space-y-12 animate-fadeIn pb-32">
        <button onClick={() => setView('hub')} className="text-sm font-black text-gray-400 uppercase tracking-widest hover:text-amber-600 transition-colors">
          ← Back to Academy
        </button>
        
        <div className="space-y-2">
          <span className="text-xs font-black text-amber-500 uppercase tracking-[0.3em]">Masterclass Report</span>
          <h1 className="text-5xl font-black text-text-primary dark:text-dark-text-primary tracking-tight">{industry} Landscape</h1>
        </div>

        {isLoading ? (
          <div className="py-32 flex flex-col items-center"><LoadingSpinner /><p className="mt-4 font-bold text-gray-400 uppercase text-xs tracking-widest">Compiling Industry Intel...</p></div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
            <div className="lg:col-span-8 bg-white p-12 rounded-[2.5rem] border border-gray-100 shadow-sm dark:bg-dark-card-bg dark:border-dark-gray-800">
              <div className="prose prose-amber max-w-none dark:prose-invert" dangerouslySetInnerHTML={{ __html: formatMarkdownToHtml(masterclassData?.report || '') }} />
            </div>
            <div className="lg:col-span-4 space-y-6">
              <div className="p-8 bg-gray-50 rounded-[2rem] border border-gray-100 dark:bg-dark-gray-800 dark:border-dark-gray-700 sticky top-24">
                <h4 className="font-black text-xs uppercase tracking-widest mb-6">Research Nodes</h4>
                <GroundingLinks links={masterclassData?.links || []} />
                <div className="mt-8 pt-6 border-t border-gray-200 dark:border-dark-gray-700">
                  <DownloadButton content={masterclassData?.report || ''} filename="masterclass-report.md" label="Export Report" />
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  if (view === 'archives') {
    return (
      <div className="max-w-4xl mx-auto space-y-16 animate-fadeIn pb-32">
        <button onClick={() => setView('hub')} className="text-sm font-black text-gray-400 uppercase tracking-widest hover:text-amber-600 transition-colors">
          ← Back to Academy
        </button>
        <div className="text-center space-y-4">
          <span className="text-[0.65rem] font-black text-amber-500 uppercase tracking-[0.4em]">Curated Intelligence</span>
          <h2 className="text-6xl font-black tracking-tighter">Success Library</h2>
          <p className="text-xl text-text-secondary font-medium max-w-xl mx-auto opacity-70">Deconstructing landmark shifts in the {industry} sector with clear, systematic insights.</p>
        </div>

        {isLoading ? (
          <div className="py-40 flex flex-col items-center justify-center space-y-6">
            <LoadingSpinner />
            <p className="text-xs font-black text-gray-400 uppercase tracking-widest animate-pulse">Retrieving Industry Archives...</p>
          </div>
        ) : (
          <div className="space-y-20">
            <div className="space-y-20">
              {cases.map((c, i) => (
                <div key={i} className="group relative animate-slideUp">
                  <div className="absolute top-0 left-0 bottom-0 w-1.5 bg-amber-100 group-hover:bg-amber-500 transition-colors rounded-full -ml-8 hidden md:block"></div>
                  
                  <div className="bg-white p-12 rounded-[4rem] border border-gray-100 shadow-xl dark:bg-dark-card-bg dark:border-dark-gray-800 space-y-12">
                    <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-gray-50 dark:border-dark-gray-700 pb-8">
                      <div className="space-y-1">
                        <span className="text-[0.6rem] font-black uppercase text-amber-500 tracking-[0.2em]">Institutional CaseStudy</span>
                        <h3 className="text-4xl font-black tracking-tight">{cleanText(c.company)}</h3>
                      </div>
                      <div className="px-5 py-2 bg-amber-50 rounded-full text-amber-700 font-black text-[0.6rem] uppercase tracking-widest border border-amber-100 dark:bg-amber-950/30 dark:border-amber-900">
                        Tier 1 Influence
                      </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
                      <div className="space-y-4">
                        <div className="flex items-center space-x-3">
                           <span className="w-10 h-10 rounded-xl bg-gray-50 flex items-center justify-center text-xl shadow-sm dark:bg-dark-gray-800">🏛️</span>
                           <h4 className="text-sm font-black uppercase tracking-widest text-gray-400">The Context</h4>
                        </div>
                        <p className="text-base text-text-secondary dark:text-dark-text-secondary font-medium leading-relaxed">
                          {cleanText(c.context)}
                        </p>
                      </div>

                      <div className="space-y-4">
                        <div className="flex items-center space-x-3">
                           <span className="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center text-xl shadow-sm dark:bg-amber-900/20">⚡</span>
                           <h4 className="text-sm font-black uppercase tracking-widest text-amber-600">The Pivot</h4>
                        </div>
                        <p className="text-base font-bold text-text-primary dark:text-dark-text-primary leading-snug">
                          {cleanText(c.pivotalDecision)}
                        </p>
                      </div>

                      <div className="space-y-4">
                        <div className="flex items-center space-x-3">
                           <span className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center text-xl shadow-sm dark:bg-emerald-900/20">📈</span>
                           <h4 className="text-sm font-black uppercase tracking-widest text-emerald-600">The Growth</h4>
                        </div>
                        <p className="text-base text-text-secondary dark:text-dark-text-secondary font-medium leading-relaxed">
                          {cleanText(c.outcome)}
                        </p>
                      </div>
                    </div>

                    <div className="p-8 bg-gray-50 rounded-[2.5rem] dark:bg-dark-gray-900/40 border-2 border-dashed border-gray-200 dark:border-dark-gray-800">
                      <div className="flex items-start gap-6">
                         <span className="text-4xl">💡</span>
                         <div className="space-y-2">
                           <h5 className="text-[0.65rem] font-black uppercase tracking-widest text-gray-400">Strategic Founder Lesson</h5>
                           <p className="text-xl font-bold italic text-text-primary dark:text-dark-text-primary leading-relaxed">
                             "{cleanText(c.founderLesson)}"
                           </p>
                         </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Load More Button */}
            <div className="flex justify-center pt-8">
               <button 
                 onClick={handleLoadMoreCases} 
                 disabled={isLoadingMore}
                 className="group flex items-center space-x-4 px-12 py-5 bg-white dark:bg-dark-card-bg border-2 border-gray-100 dark:border-dark-gray-800 rounded-3xl font-black text-sm uppercase tracking-widest hover:border-amber-500 hover:text-amber-600 transition-all shadow-xl active:scale-95 disabled:opacity-50"
               >
                 {isLoadingMore ? (
                   <>
                     <div className="w-4 h-4 border-2 border-amber-500 border-t-transparent rounded-full animate-spin"></div>
                     <span>Analyzing Archives...</span>
                   </>
                 ) : (
                   <>
                     <span>Explore More Case Studies</span>
                     <svg className="w-5 h-5 group-hover:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}><path d="M13 5l7 7-7 7M5 12h14" /></svg>
                   </>
                 )}
               </button>
            </div>
          </div>
        )}
        
        <div className="pt-12 text-center opacity-40">
           <p className="text-[0.6rem] font-black uppercase tracking-[0.5em]">Archives v2.1 • Multi-Generation Active</p>
        </div>
      </div>
    );
  }

  if (view === 'studio') {
    return (
      <div className="max-w-5xl mx-auto space-y-12 animate-fadeIn pb-32">
        <button onClick={() => { setView('hub'); setActiveFramework(null); }} className="text-sm font-black text-gray-400 uppercase tracking-widest hover:text-amber-600 transition-colors">
          ← Back to Academy
        </button>
        <div className="flex flex-col md:flex-row justify-between items-end border-b border-gray-100 pb-10 dark:border-dark-gray-800 gap-8">
          <div className="space-y-2">
            <h2 className="text-5xl font-black tracking-tight">Model Lab</h2>
            <p className="text-lg text-text-secondary font-medium">Blueprint the core architecture for {orgName}.</p>
          </div>
          <div className="flex gap-3 bg-gray-50 p-2 rounded-2xl dark:bg-dark-gray-800">
            {[
              { id: 'swot', label: 'SWOT' },
              { id: 'pulse', label: 'Venture Pulse' },
              { id: 'roadmap', label: 'Growth Roadmap' }
            ].map(f => (
              <button 
                key={f.id} 
                onClick={() => loadFramework(f.id)} 
                className={`px-8 py-3 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${
                  activeFramework === f.id 
                  ? 'bg-amber-500 text-white shadow-lg' 
                  : 'bg-white text-gray-400 hover:bg-gray-100 dark:bg-dark-gray-900'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {isLoading ? (
          <div className="py-40 flex flex-col items-center justify-center space-y-6">
            <LoadingSpinner />
            <span className="text-xs font-black text-gray-400 uppercase tracking-widest animate-pulse">Drafting Strategy Frame...</span>
          </div>
        ) : frameworkData ? (
          <div className="animate-slideUp">
            {activeFramework === 'swot' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {[
                  { key: 'strengths', icon: '💪', color: 'bg-emerald-400', label: 'Strengths' },
                  { key: 'weaknesses', icon: '📉', color: 'bg-rose-400', label: 'Weaknesses' },
                  { key: 'opportunities', icon: '🌟', color: 'bg-blue-400', label: 'Opportunities' },
                  { key: 'threats', icon: '⚠️', color: 'bg-amber-400', label: 'Threats' }
                ].map(cat => (
                  <div key={cat.key} className="p-10 bg-white border border-gray-100 rounded-[3rem] shadow-sm dark:bg-dark-card-bg dark:border-dark-gray-800 group hover:shadow-xl transition-all">
                    <h4 className="text-2xl font-black mb-8 flex items-center">
                      <span className={`w-12 h-12 rounded-2xl ${cat.color} text-white flex items-center justify-center text-xl mr-5 shadow-lg group-hover:scale-110 transition-transform`}>
                        {cat.icon}
                      </span>
                      {cat.label}
                    </h4>
                    <ul className="space-y-4">
                      {frameworkData[cat.key].map((item: string, i: number) => (
                        <li key={i} className="text-base font-bold text-text-secondary flex items-start dark:text-dark-text-secondary">
                          <span className="mr-4 opacity-20 mt-1.5 w-1.5 h-1.5 rounded-full bg-current flex-shrink-0"></span>
                          {cleanText(item)}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            )}

            {activeFramework === 'pulse' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                 {[
                   { key: 'friction', label: 'The Friction', icon: '🧩', sub: 'Problem', color: 'border-rose-200' },
                   { key: 'relief', label: 'The Relief', icon: '⚡', sub: 'Solution', color: 'border-emerald-200' },
                   { key: 'edge', label: 'The Edge', icon: '🛡️', sub: 'Uniqueness', color: 'border-blue-200' },
                   { key: 'fuel', label: 'The Fuel', icon: '💰', sub: 'Revenue', color: 'border-amber-200' }
                 ].map(item => (
                   <div key={item.key} className={`p-10 bg-white border-l-8 ${item.color} rounded-3xl shadow-sm dark:bg-dark-card-bg transition-all hover:translate-x-1`}>
                      <div className="flex items-center space-x-4 mb-6">
                        <span className="text-4xl">{item.icon}</span>
                        <div className="space-y-0.5">
                           <span className="text-[0.6rem] font-black uppercase tracking-widest text-gray-400">{item.sub}</span>
                           <h4 className="text-2xl font-black tracking-tight">{item.label}</h4>
                        </div>
                      </div>
                      <p className="text-lg font-bold text-text-secondary dark:text-dark-text-secondary leading-relaxed">
                        {cleanText(frameworkData[item.key])}
                      </p>
                   </div>
                 ))}
              </div>
            )}

            {activeFramework === 'roadmap' && (
              <div className="space-y-8 max-w-3xl mx-auto">
                 {[
                   { key: 'month1', label: 'Month 1: The Setup', icon: '🏁', color: 'bg-indigo-50 text-indigo-600' },
                   { key: 'month3', label: 'Month 3: Validation', icon: '🧪', color: 'bg-blue-50 text-blue-600' },
                   { key: 'month6', label: 'Month 6: Traction', icon: '🚀', color: 'bg-emerald-50 text-emerald-600' }
                 ].map((item, idx) => (
                   <div key={item.key} className="flex gap-8 group">
                      <div className="flex flex-col items-center">
                         <div className={`w-14 h-14 rounded-2xl ${item.color} flex items-center justify-center text-2xl shadow-sm border border-current/10 font-black`}>
                           {item.icon}
                         </div>
                         {idx < 2 && <div className="w-1 h-20 bg-gray-100 rounded-full my-2 dark:bg-dark-gray-800"></div>}
                      </div>
                      <div className="flex-grow pt-1 pb-10 space-y-3">
                         <h4 className="text-xl font-black tracking-tight group-hover:text-amber-600 transition-colors">{item.label}</h4>
                         <p className="text-lg font-medium text-text-secondary dark:text-dark-text-secondary leading-relaxed">
                           {cleanText(frameworkData[item.key])}
                         </p>
                      </div>
                   </div>
                 ))}
                 
                 <div className="mt-12 p-8 bg-rose-50 rounded-[2.5rem] border-2 border-dashed border-rose-200 dark:bg-rose-950/10 dark:border-rose-900/30 flex items-start space-x-6">
                    <span className="text-3xl">⚠️</span>
                    <div className="space-y-1">
                       <h5 className="text-sm font-black text-rose-700 uppercase tracking-widest">Critical Strategic Risk</h5>
                       <p className="text-lg font-bold text-rose-600 italic leading-snug">
                         "{cleanText(frameworkData.mainRisk)}"
                       </p>
                    </div>
                 </div>
              </div>
            )}
            
            <div className="mt-16 flex justify-center">
              <DownloadButton 
                content={JSON.stringify(frameworkData, null, 2)} 
                filename={`${activeFramework}-model.json`} 
                label="Download JSON Data" 
              />
            </div>
          </div>
        ) : (
          <div className="py-40 text-center bg-gray-50 rounded-[3.5rem] border-4 border-dashed border-gray-100 dark:bg-dark-gray-800 dark:border-dark-gray-700">
            <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center text-5xl shadow-xl mx-auto mb-8 dark:bg-dark-card-bg">📐</div>
            <h3 className="text-2xl font-black text-gray-300 dark:text-dark-gray-600 mb-2">Architectural Canvas Idle</h3>
            <p className="text-gray-400 font-medium max-w-sm mx-auto">
              Select a strategic framework above to start mapping the structural integrity of your venture.
            </p>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-12 pb-32 animate-fadeIn">
      <Link to="/" className="text-sm font-black text-gray-400 uppercase tracking-widest hover:text-primary transition-colors">
        ← Exit Academy
      </Link>

      <div className="text-center space-y-6 py-12">
        <div className="inline-block p-4 bg-gray-50 rounded-3xl mb-4 dark:bg-dark-gray-800">
          <span className="text-4xl">🏛️</span>
        </div>
        <h1 className="text-6xl font-black text-text-primary dark:text-dark-text-primary tracking-tighter">Founders Academy</h1>
        <p className="text-xl text-text-secondary dark:text-dark-text-secondary font-medium max-w-2xl mx-auto leading-relaxed">
          The essential curriculum for a <span className="text-amber-600 font-black underline decoration-2 decoration-amber-200">{industry}</span> visionary.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <SimpleCard 
          title="Sector Intel" 
          desc="Real-time market depth and competitive landscape."
          icon="📊"
          onClick={loadMasterclass}
        />
        <SimpleCard 
          title="Success Library" 
          desc="Archive of landmark cases and founder lessons."
          icon="📖"
          onClick={loadArchives}
        />
        <SimpleCard 
          title="Model Lab" 
          desc="Structural frameworks to blueprint your vision."
          icon="📐"
          onClick={() => setView('studio')}
        />
      </div>

      <div className="mt-20 p-10 bg-gray-50 rounded-[3rem] border border-gray-200 text-center dark:bg-dark-gray-800 dark:border-dark-gray-700">
        <h4 className="text-xs font-black text-amber-600 uppercase tracking-[0.4em] mb-4">Dreaming Stage Path</h4>
        <p className="text-text-secondary font-bold text-lg max-w-lg mx-auto mb-8">
          Verify your market assumptions first. We recommend starting with the <span className="text-text-primary underline">Sector Intel Report</span>.
        </p>
        <button 
          onClick={loadMasterclass}
          className="px-10 py-4 bg-white text-text-primary font-black rounded-2xl border-2 border-gray-200 hover:border-amber-500 hover:text-amber-600 transition-all shadow-sm active:scale-95"
        >
          Verify Hypothesis
        </button>
      </div>
    </div>
  );
};

export default LearningHub;