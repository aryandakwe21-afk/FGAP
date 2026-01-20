import React, { useState, useCallback, useMemo } from 'react';
import { Link } from 'react-router-dom';
import LoadingSpinner from '../components/LoadingSpinner';
import { generateVisualConcept } from '../services/geminiService';
import { useNotification } from '../components/NotificationSystem';

interface VisualsStudioProps {
  organizationProfile: any | null;
}

const VisualsStudio: React.FC<VisualsStudioProps> = ({ organizationProfile }) => {
  const [prompt, setPrompt] = useState('');
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { showNotification } = useNotification();

  const ventureName = organizationProfile?.name || 'Venture';
  const ventureIndustry = organizationProfile?.industry || 'Startup';

  const handleGenerate = useCallback(async (e?: React.FormEvent, overridePrompt?: string) => {
    if (e) e.preventDefault();
    
    // Construct the final prompt with deep venture context
    const basePrompt = overridePrompt || prompt;
    if (!basePrompt.trim() && !organizationProfile) {
      showNotification('Please provide a description or complete your venture profile.', 'warning');
      return;
    }

    // High-quality systematic prompt engineering for Gemini Image model
    const enhancedPrompt = `A professional, world-class business logo for "${ventureName}". 
    The company operates in the ${ventureIndustry} sector. 
    Design Requirements: ${basePrompt || 'Clean, minimalist, and industry-specific symbology.'} 
    Avoid cluttered details. High contrast, vector style, flat design.`;

    setIsLoading(true);
    setError(null);
    try {
      const url = await generateVisualConcept(enhancedPrompt);
      setImageUrl(url);
      showNotification('Brand visual synthesized!', 'success');
    } catch (err) {
      setError((err as Error).message);
      showNotification((err as Error).message, 'error');
    } finally {
      setIsLoading(false);
    }
  }, [prompt, organizationProfile, ventureName, ventureIndustry, showNotification]);

  const stylePresets = useMemo(() => [
    { 
      label: "Modern Minimalist", 
      icon: "✨", 
      style: "Ultra-modern, thin lines, high-end luxury feel, monochrome palette with one accent color." 
    },
    { 
      label: "Trust & Growth", 
      icon: "📈", 
      style: "Bold shapes, navy and emerald palette, representing stability and upward momentum." 
    },
    { 
      label: "Tech-Forward", 
      icon: "💎", 
      style: "Geometric patterns, vibrant blue gradients, neon accents, cyber-professional aesthetic." 
    },
    { 
      label: "Heritage Fusion", 
      icon: "🏛️", 
      style: "Subtle Indian motifs integrated into a sleek corporate emblem, warm saffron and deep gold tones." 
    },
  ], []);

  const applyPreset = (style: string) => {
    const newPrompt = `Style Focus: ${style}`;
    setPrompt(newPrompt);
    handleGenerate(undefined, newPrompt);
  };

  return (
    <div className="space-y-8 pb-24 max-w-6xl mx-auto px-4">
      <Link to="/" className="inline-flex items-center text-[#8B5CF6] font-bold hover:underline mb-2 group">
        <svg className="w-5 h-5 mr-2 group-hover:-translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}><path d="M15 19l-7-7 7-7" strokeLinecap="round" strokeLinejoin="round"/></svg>
        Back to Dashboard
      </Link>

      {/* Hero Header */}
      <div className="bg-[#8B5CF6] p-10 md:p-14 rounded-[3.5rem] text-white shadow-2xl relative overflow-hidden border border-white/10">
        <div className="absolute top-0 right-0 w-96 h-96 bg-white/10 rounded-full -mr-48 -mt-48 blur-3xl animate-pulse"></div>
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-10">
          <div className="space-y-4">
            <div className="flex items-center space-x-5">
              <span className="p-4 bg-white/20 backdrop-blur-md rounded-3xl text-4xl shadow-xl">🎨</span>
              <div>
                <h1 className="text-5xl font-black tracking-tighter">Visuals Studio</h1>
                <div className="flex items-center space-x-2 mt-1">
                   <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse"></div>
                   <span className="text-[0.6rem] font-black uppercase tracking-[0.3em] text-purple-100">Venture Profile Sync Active</span>
                </div>
              </div>
            </div>
            <p className="text-xl font-medium opacity-95 max-w-xl leading-relaxed">
              Synthesizing a professional brand identity for <span className="font-black underline decoration-purple-300 decoration-4">{ventureName}</span> in the {ventureIndustry} sector.
            </p>
          </div>
          
          <div className="bg-white/10 backdrop-blur-xl p-8 rounded-[3rem] border border-white/20 flex flex-col items-center shadow-inner">
             <div className="text-[0.6rem] font-black uppercase tracking-[0.2em] mb-3 opacity-70">Rendering Engine</div>
             <div className="flex items-center space-x-3">
               <span className="text-lg font-black tracking-tight uppercase">Titan Image Ready</span>
             </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Architect Side */}
        <div className="lg:col-span-5 space-y-8">
          <div className="bg-white dark:bg-dark-card-bg p-10 rounded-[3.5rem] border-2 border-gray-50 shadow-2xl transition-all">
            <h3 className="text-xl font-black mb-8 flex items-center text-text-primary dark:text-dark-text-primary">
              <span className="mr-3 text-2xl">🪄</span> Brand Architect
            </h3>

            <div className="space-y-10">
              {/* Profile Context Readout */}
              <div className="p-6 bg-gray-50 dark:bg-dark-gray-800/50 rounded-[2rem] border-2 border-dashed border-gray-200 dark:border-dark-gray-700">
                <span className="text-[0.6rem] font-black uppercase tracking-widest text-gray-400 mb-4 block">Linking Venture Metadata</span>
                <div className="grid grid-cols-2 gap-4">
                   <div className="space-y-1">
                      <div className="text-[0.55rem] font-black text-purple-500 uppercase">Target Name</div>
                      <div className="text-sm font-bold truncate">{ventureName}</div>
                   </div>
                   <div className="space-y-1">
                      <div className="text-[0.55rem] font-black text-purple-500 uppercase">Sector Context</div>
                      <div className="text-sm font-bold truncate">{ventureIndustry}</div>
                   </div>
                </div>
              </div>

              <form onSubmit={handleGenerate} className="space-y-6">
                <div className="space-y-2">
                  <label className="text-[0.65rem] font-black uppercase tracking-widest text-gray-400 block ml-2">Custom Stylistic Directives (Optional)</label>
                  <textarea
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    className="w-full p-6 bg-gray-50 border-2 border-transparent focus:border-[#8B5CF6] focus:bg-white outline-none min-h-[160px] text-lg font-bold transition-all shadow-inner dark:bg-dark-gray-800 dark:border-dark-gray-700 dark:text-dark-text-primary rounded-[2rem] resize-none leading-relaxed"
                    placeholder="e.g. 'Use eco-friendly greens', 'Abstract symbol only'..."
                    disabled={isLoading}
                  />
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-6 bg-[#8B5CF6] text-white font-black rounded-3xl hover:bg-purple-700 transition-all shadow-2xl active:scale-95 text-xl flex items-center justify-center space-x-4"
                >
                  {isLoading ? (
                    <>
                      <div className="w-6 h-6 border-3 border-white/30 border-t-white rounded-full animate-spin"></div>
                      <span>Synthesizing Brand...</span>
                    </>
                  ) : (
                    <span>Render {ventureName} Logo</span>
                  )}
                </button>
              </form>

              <div className="pt-8 border-t border-gray-100 dark:border-dark-gray-800">
                <h4 className="text-[0.65rem] font-black uppercase tracking-widest text-gray-400 mb-6 ml-2">Strategic Visual Presets</h4>
                <div className="grid grid-cols-2 gap-4">
                  {stylePresets.map((preset, idx) => (
                    <button
                      key={idx}
                      onClick={() => applyPreset(preset.style)}
                      disabled={isLoading}
                      className="flex flex-col items-center justify-center p-6 bg-gray-50 border-2 border-transparent hover:border-purple-200 hover:bg-purple-50/30 transition-all dark:bg-dark-gray-800 dark:border-dark-gray-700 group rounded-[2rem]"
                    >
                      <span className="text-3xl mb-3 group-hover:scale-125 transition-transform">{preset.icon}</span>
                      <span className="text-[0.65rem] font-black uppercase tracking-widest text-text-secondary dark:text-dark-text-secondary group-hover:text-[#8B5CF6] text-center leading-tight">
                        {preset.label}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Preview Side */}
        <div className="lg:col-span-7 space-y-8">
          <div className="bg-white dark:bg-dark-card-bg rounded-[4.5rem] aspect-square border-8 border-gray-50 shadow-3xl overflow-hidden relative group flex items-center justify-center p-12 transition-all">
            {isLoading ? (
              <div className="flex flex-col items-center space-y-8">
                <div className="relative">
                  <div className="w-48 h-48 bg-purple-100 rounded-full animate-ping blur-2xl opacity-40"></div>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <LoadingSpinner />
                  </div>
                </div>
                <div className="text-center space-y-2">
                   <p className="text-[#8B5CF6] font-black text-2xl animate-pulse tracking-tighter uppercase">Developing Concept Art</p>
                   <p className="text-text-muted font-bold text-xs uppercase tracking-widest">Applying ${ventureIndustry} Design Language</p>
                </div>
              </div>
            ) : imageUrl ? (
              <div className="relative w-full h-full animate-fadeIn">
                <img 
                  src={imageUrl} 
                  alt={`${ventureName} Logo`} 
                  className="w-full h-full object-contain rounded-[3.5rem] shadow-2xl group-hover:scale-[1.03] transition-transform duration-1000" 
                />
                
                {/* Overlay Actions */}
                <div className="absolute inset-0 bg-purple-900/10 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-6">
                  <a
                    href={imageUrl}
                    download={`${ventureName.replace(/\s+/g, '-').toLowerCase()}-logo.png`}
                    className="p-6 bg-white text-[#8B5CF6] rounded-full shadow-4xl hover:scale-110 active:scale-90 transition-all border-4 border-purple-50"
                    title="Export High-Res Concept"
                  >
                    <svg className="w-10 h-10" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}><path d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
                  </a>
                </div>
              </div>
            ) : (
              <div className="text-center space-y-10 animate-slideUp">
                <div className="relative inline-block">
                  <div className="w-48 h-48 bg-gray-50 dark:bg-dark-gray-800 rounded-[4rem] flex items-center justify-center text-8xl shadow-inner border-4 border-dashed border-gray-100 dark:border-dark-gray-700">
                    🏗️
                  </div>
                  <div className="absolute -bottom-4 -right-4 w-20 h-20 bg-[#8B5CF6] rounded-3xl flex items-center justify-center text-white text-4xl shadow-2xl border-8 border-white dark:border-dark-card-bg">
                    ✏️
                  </div>
                </div>
                <div className="space-y-3">
                  <h3 className="text-4xl font-black text-text-primary dark:text-dark-text-primary tracking-tight">System Idle</h3>
                  <p className="text-lg text-text-secondary dark:text-dark-text-secondary font-medium max-w-sm mx-auto leading-relaxed">
                    Ready to build a visual identity for <strong>{ventureName}</strong>. Select a style or initiate a custom render on the left.
                  </p>
                </div>
              </div>
            )}
          </div>
          
          {imageUrl && !isLoading && (
            <div className="flex justify-center animate-slideUp">
               <div className="px-10 py-5 bg-purple-50 rounded-[2rem] border-2 border-dashed border-purple-200 flex items-center space-x-4 dark:bg-purple-950/20 dark:border-purple-800">
                 <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-xl shadow-sm">🚀</div>
                 <div className="space-y-0.5">
                   <div className="text-[0.6rem] font-black text-purple-600 uppercase tracking-widest">Next Operational Milestone</div>
                   <Link to="/pitch-deck-assistant" className="text-base font-black text-purple-900 dark:text-purple-300 hover:underline">
                     Integrate into Pitch Deck →
                   </Link>
                 </div>
               </div>
            </div>
          )}
        </div>
      </div>

      <div className="pt-16 text-center opacity-40">
         <p className="text-[0.6rem] font-black uppercase tracking-[0.7em]">Titan Graphics Engine v4.2 • Profile-Sync Active</p>
      </div>
    </div>
  );
};

export default VisualsStudio;