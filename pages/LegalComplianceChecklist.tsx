import React, { useState, useCallback, useEffect } from 'react';
import { Link } from 'react-router-dom';
import LoadingSpinner from '../components/LoadingSpinner';
import { generateLegalComplianceChecklist } from '../services/geminiService';
import { useNotification } from '../components/NotificationSystem';
import { BusinessStage } from '../types';

interface LegalComplianceChecklistProps {
  organizationProfile: any | null;
}

const LOCAL_STORAGE_KEY = 'foundersGuruLegalCompliance';

const LegalComplianceChecklist: React.FC<LegalComplianceChecklistProps> = ({ organizationProfile }) => {
  const [checklist, setChecklist] = useState<any[]>([]);
  const [savedProgress, setSavedProgress] = useState<any>({});
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [activeCategoryIndex, setActiveCategoryIndex] = useState<number>(0);
  const [expandedItems, setExpandedItems] = useState<Set<string>>(new Set());
  const { showNotification } = useNotification();

  const currentIndustry = organizationProfile?.industry || 'Startup';
  const businessStage = localStorage.getItem('foundersGuru_businessStage') || BusinessStage.IDEA;

  const ensureString = (value: any): string => {
    if (typeof value === 'object' && value !== null) return JSON.stringify(value);
    return String(value || '');
  };

  useEffect(() => {
    const loadAndGenerateChecklist = async () => {
      if (!organizationProfile || !organizationProfile.industry) {
        setError("Please complete your organization profile to generate the legal checklist.");
        return;
      }

      setIsLoading(true);
      setError(null);

      try {
        const storedDataString = localStorage.getItem(LOCAL_STORAGE_KEY);
        let storedComplianceData: any[] = storedDataString ? JSON.parse(storedDataString) : [];
        let industryData = storedComplianceData.find(data => data.industry === currentIndustry);

        if (industryData && Array.isArray(industryData.generatedChecklist)) {
          setChecklist(industryData.generatedChecklist);
          setSavedProgress(industryData.progress || {});
        } else {
          const generated = await generateLegalComplianceChecklist(organizationProfile);
          const validatedGenerated = Array.isArray(generated) ? generated : [];
          setChecklist(validatedGenerated);
          setSavedProgress({});

          storedComplianceData = storedComplianceData.filter(data => data.industry !== currentIndustry);
          storedComplianceData.push({ industry: currentIndustry, generatedChecklist: validatedGenerated, progress: {} });
          localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(storedComplianceData));
        }
      } catch (err) {
        setError(`Failed to retrieve regulatory framework: ${(err as Error).message}`);
      } finally {
        setIsLoading(false);
      }
    };

    loadAndGenerateChecklist();
  }, [organizationProfile, currentIndustry]);

  const saveProgressToLocalStorage = useCallback((newProgress: any) => {
    if (!currentIndustry) return;
    const storedDataString = localStorage.getItem(LOCAL_STORAGE_KEY);
    let storedComplianceData: any[] = storedDataString ? JSON.parse(storedDataString) : [];
    const index = storedComplianceData.findIndex(data => data.industry === currentIndustry);
    if (index > -1) {
      storedComplianceData[index].progress = newProgress;
    }
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(storedComplianceData));
  }, [currentIndustry]);

  const handleStatusChange = useCallback((itemId: string, newStatus: string) => {
    setSavedProgress((prev: any) => {
      const updated = {
        ...prev,
        [itemId]: { ...(prev[itemId] || { notes: '' }), status: newStatus }
      };
      saveProgressToLocalStorage(updated);
      return updated;
    });
    if (newStatus === 'completed') {
      showNotification("Milestone secured! Record updated in the vault.", "success");
    }
  }, [saveProgressToLocalStorage, showNotification]);

  const handleNotesChange = useCallback((itemId: string, newNotes: string) => {
    setSavedProgress((prev: any) => {
      const updated = {
        ...prev,
        [itemId]: { ...(prev[itemId] || { status: 'not-started' }), notes: newNotes }
      };
      saveProgressToLocalStorage(updated);
      return updated;
    });
  }, [saveProgressToLocalStorage]);

  const handleRegenerateChecklist = useCallback(async () => {
    if (!organizationProfile) return;
    setIsLoading(true);
    setError(null);
    try {
      const newChecklist = await generateLegalComplianceChecklist(organizationProfile);
      setChecklist(Array.isArray(newChecklist) ? newChecklist : []);
      setSavedProgress({});
      showNotification('Regulatory blueprint updated for your current stage.', 'info');
    } catch (err) {
      setError(`Refresh failed.`);
    } finally {
      setIsLoading(false);
    }
  }, [organizationProfile, showNotification]);

  const toggleExpand = (id: string) => {
    setExpandedItems(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const activeCategory = checklist[activeCategoryIndex];

  return (
    <div className="space-y-8 pb-32 animate-fadeIn max-w-5xl mx-auto px-4">
      <Link to="/" className="inline-flex items-center text-primary font-bold hover:underline mb-2">
        ← {businessStage === BusinessStage.ESTABLISHED ? "Exit Governance Suite" : "Exit Regulatory Suite"}
      </Link>

      {/* Modern & Clean Header */}
      <div className="bg-gradient-to-br from-[#1e293b] to-[#334155] p-10 md:p-14 rounded-[3.5rem] text-white shadow-2xl relative overflow-hidden border border-white/5">
        <div className="absolute top-0 right-0 w-80 h-80 bg-primary/20 rounded-full -mr-32 -mt-32 blur-3xl animate-pulse"></div>
        <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="space-y-4">
            <div className="flex items-center space-x-5">
              <div className="w-16 h-16 bg-white/10 backdrop-blur-3xl rounded-[1.5rem] flex items-center justify-center text-4xl shadow-xl border border-white/20">
                {businessStage === BusinessStage.ESTABLISHED ? "🏛️" : "⚖️"}
              </div>
              <div>
                <h1 className="text-4xl font-black tracking-tighter leading-tight">
                  {businessStage === BusinessStage.ESTABLISHED ? "Governance Suite" : "Compliance Blueprint"}
                </h1>
                <div className="flex items-center space-x-3 mt-1">
                   <span className="px-3 py-0.5 bg-primary/20 text-primary-light text-[0.6rem] font-black uppercase tracking-widest rounded-full border border-primary/30">
                     {businessStage === BusinessStage.ESTABLISHED ? "Managing Phase" : "Building Phase"}
                   </span>
                   <span className="text-[0.65rem] font-bold opacity-60 uppercase tracking-widest">{currentIndustry} • India</span>
                </div>
              </div>
            </div>
            <p className="text-lg font-medium opacity-80 max-w-xl leading-relaxed">
              {businessStage === BusinessStage.ESTABLISHED 
                ? `Institutional governance and board-level compliance for ${organizationProfile?.name || 'Your Venture'}.` 
                : `Managing critical legal milestones for ${organizationProfile?.name || 'Your Venture'}.`}
            </p>
          </div>
          
          <button 
            onClick={handleRegenerateChecklist}
            className="px-8 py-4 bg-white/10 hover:bg-white/20 text-white font-black text-sm uppercase tracking-widest rounded-2xl border border-white/20 transition-all active:scale-95 shadow-lg backdrop-blur-md"
          >
            Refresh Framework
          </button>
        </div>
      </div>

      {isLoading ? (
        <div className="py-40 flex flex-col items-center space-y-8">
          <LoadingSpinner />
          <div className="text-center">
            <h3 className="text-2xl font-black text-primary animate-pulse tracking-tight uppercase">Scanning Regulatory Directives</h3>
            <p className="text-gray-400 font-medium mt-2">Connecting to MCA & Industry portals...</p>
          </div>
        </div>
      ) : error ? (
        <div className="p-12 bg-red-50 text-center space-y-4">
          <span className="text-5xl">🛑</span>
          <h3 className="text-2xl font-black text-red-600">Audit Interrupted</h3>
          <p className="text-red-500 font-medium max-w-md mx-auto">{ensureString(error)}</p>
          <button onClick={handleRegenerateChecklist} className="px-8 py-3 bg-red-600 text-white font-black rounded-xl active:scale-95 transition-all">Retry Audit</button>
        </div>
      ) : (
        <div className="space-y-12">
          {/* Category Navigation - Pill Style */}
          <div className="flex flex-wrap gap-3 overflow-x-auto pb-4 custom-scrollbar">
            {checklist.map((cat, idx) => (
              <button
                key={idx}
                onClick={() => setActiveCategoryIndex(idx)}
                className={`px-8 py-4 rounded-full font-black text-sm transition-all whitespace-nowrap shadow-sm border-2 ${
                  activeCategoryIndex === idx 
                  ? 'bg-primary text-white border-primary shadow-primary/20' 
                  : 'bg-white text-gray-400 border-gray-100 hover:border-primary/20 dark:bg-dark-card-bg dark:border-dark-gray-800'
                }`}
              >
                {cat.title}
              </button>
            ))}
          </div>

          {/* Compliance Tasks */}
          {activeCategory && (
            <div className="animate-slideUp space-y-8">
              <div className="flex items-center space-x-4 mb-4">
                 <div className="h-0.5 bg-gray-100 flex-grow dark:bg-dark-gray-800"></div>
                 <span className="text-[0.65rem] font-black text-gray-400 uppercase tracking-[0.3em]">Operational Milestone: {activeCategory.title}</span>
                 <div className="h-0.5 bg-gray-100 flex-grow dark:bg-dark-gray-800"></div>
              </div>

              <div className="grid grid-cols-1 gap-6">
                {activeCategory.items.map((item: any, i: number) => {
                  const itemProgress = savedProgress[item.id] || { status: 'not-started', notes: '' };
                  const isExpanded = expandedItems.has(item.id);
                  
                  return (
                    <div 
                      key={item.id} 
                      className={`group bg-white rounded-[3rem] border-2 transition-all duration-300 dark:bg-dark-card-bg ${
                        itemProgress.status === 'completed' 
                        ? 'border-emerald-100 opacity-60' 
                        : itemProgress.status === 'in-progress' 
                        ? 'border-primary/40 shadow-xl' 
                        : 'border-gray-50 hover:border-primary/20 shadow-sm'
                      } dark:border-dark-gray-800`}
                    >
                      <div className="p-8 md:p-10">
                        <div className="flex flex-col lg:flex-row items-start justify-between gap-10">
                          <div className="flex-grow space-y-4">
                            <div className="flex items-center space-x-3">
                              <span className={`px-3 py-1 rounded-full text-[0.6rem] font-black uppercase tracking-widest ${
                                i % 3 === 0 ? 'bg-rose-50 text-rose-600 dark:bg-rose-950/20' : 'bg-blue-50 text-blue-600 dark:bg-blue-950/20'
                              }`}>
                                {i % 3 === 0 ? 'High Priority' : 'Routine'}
                              </span>
                              <span className="text-[0.6rem] font-black uppercase tracking-widest text-gray-300">Phase: {businessStage === BusinessStage.ESTABLISHED ? "Managing" : "Building"}</span>
                            </div>
                            <h4 className={`text-2xl font-black tracking-tight leading-tight transition-all ${itemProgress.status === 'completed' ? 'text-emerald-700 dark:text-emerald-400' : 'text-text-primary dark:text-dark-text-primary'}`}>
                              {ensureString(item.title)}
                            </h4>
                            <p className="text-lg text-text-secondary dark:text-dark-text-secondary font-medium leading-relaxed opacity-80">
                              {ensureString(item.description)}
                            </p>
                          </div>

                          <div className="flex flex-col gap-4 min-w-[220px] shrink-0">
                            <div className="flex p-1.5 bg-gray-50 rounded-2xl dark:bg-dark-gray-800">
                              {[
                                { id: 'not-started', label: 'Idle', color: 'bg-white text-gray-400 dark:bg-dark-gray-900' },
                                { id: 'in-progress', label: 'Active', color: 'bg-primary/10 text-primary' },
                                { id: 'completed', label: 'Done', color: 'bg-emerald-500 text-white' }
                              ].map(opt => (
                                <button
                                  key={opt.id}
                                  onClick={() => handleStatusChange(item.id, opt.id)}
                                  className={`flex-1 py-3 rounded-xl text-[0.6rem] font-black uppercase tracking-widest transition-all ${
                                    itemProgress.status === opt.id ? `${opt.color} shadow-sm` : 'text-gray-300 hover:text-gray-400'
                                  }`}
                                >
                                  {opt.label}
                                </button>
                              ))}
                            </div>
                            
                            <button 
                              onClick={() => toggleExpand(item.id)}
                              className={`w-full py-3.5 flex items-center justify-center space-x-2 rounded-2xl font-black text-[0.65rem] uppercase tracking-widest transition-all ${isExpanded ? 'bg-primary/10 text-primary' : 'bg-gray-50 text-gray-400 hover:bg-gray-100 dark:bg-dark-gray-800'}`}
                            >
                              {isExpanded ? 'Hide Records' : 'Open Vault'}
                            </button>
                          </div>
                        </div>

                        {isExpanded && (
                          <div className="mt-8 pt-8 border-t-2 border-dashed border-gray-100 dark:border-dark-gray-800 space-y-8 animate-fadeIn">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                               <div className="space-y-4">
                                  <h5 className="text-[0.65rem] font-black uppercase tracking-widest text-primary">Strategic Guidance</h5>
                                  <div className="p-6 bg-gray-50 rounded-[1.5rem] dark:bg-dark-gray-900/50">
                                     <p className="text-sm font-bold text-text-secondary italic leading-relaxed">
                                       "Ensure you maintain a digital copy of all receipts and filing IDs. These are essential for the 'Managing Stage' audit trails."
                                     </p>
                                  </div>
                               </div>
                               <div className="space-y-4">
                                  <div className="flex items-center justify-between">
                                     <h5 className="text-[0.65rem] font-black uppercase tracking-widest text-gray-400">Compliance Log</h5>
                                     <span className="text-[0.55rem] font-bold text-emerald-500">Auto-saved to Profile</span>
                                  </div>
                                  <textarea
                                    className="w-full p-6 bg-gray-50 border-2 border-transparent focus:border-primary focus:bg-white outline-none transition-all text-sm font-bold dark:bg-dark-gray-800 dark:border-dark-gray-700 dark:text-dark-text-primary rounded-[1.5rem] shadow-inner min-h-[140px] resize-none"
                                    placeholder="Enter Filing numbers, receipt IDs, or important dates..."
                                    value={itemProgress.notes}
                                    onChange={(e) => handleNotesChange(item.id, e.target.value)}
                                  />
                               </div>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Simple Strategy Tip */}
          <div className="bg-primary/5 p-10 rounded-[3rem] border-2 border-dashed border-primary/10 flex flex-col md:flex-row items-center gap-8 dark:bg-primary/10">
             <div className="w-20 h-20 bg-white rounded-[1.5rem] flex items-center justify-center text-4xl shadow-md dark:bg-dark-card-bg">
                {businessStage === BusinessStage.ESTABLISHED ? "🏛️" : "💡"}
             </div>
             <div className="flex-grow space-y-2 text-center md:text-left">
                <h4 className="text-xl font-black text-primary">
                  {businessStage === BusinessStage.ESTABLISHED ? "Institutional Governance" : "Building Stage Strategy"}
                </h4>
                <p className="text-text-secondary dark:text-dark-text-secondary font-medium leading-relaxed max-w-2xl">
                  {businessStage === BusinessStage.ESTABLISHED 
                    ? "In the managing phase, transparency and board-level hygiene are your competitive edges. Ensure all shareholder communications and regulatory filings are meticulously logged to maintain your institutional valuation."
                    : "In the building phase, prioritize your **Founders Agreement** and **GST Registration**. These foundational documents are mandatory before you can effectively open corporate bank accounts or hire talent."}
                </p>
             </div>
             <Link to="/co-founder" className="px-8 py-4 bg-primary text-white font-black rounded-2xl hover:bg-primary-dark transition-all active:scale-95 shadow-xl whitespace-nowrap">
               Consult Co-Founder
             </Link>
          </div>
        </div>
      )}
    </div>
  );
};

export default LegalComplianceChecklist;