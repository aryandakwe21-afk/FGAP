import React, { useState, useCallback, useMemo, useEffect } from 'react';
import { Link } from 'react-router-dom';
import LoadingSpinner from '../components/LoadingSpinner';
import { GoogleGenAI } from '@google/genai';
import { useNotification } from '../components/NotificationSystem';

interface AdStudioProps {
  organizationProfile: any | null;
}

const AdStudio: React.FC<AdStudioProps> = ({ organizationProfile }) => {
  const [adType, setAdType] = useState<'brochure' | 'poster' | 'template' | 'video'>('poster');
  const [requirements, setRequirements] = useState('');
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [videoProductionStep, setVideoProductionStep] = useState(0);
  const { showNotification } = useNotification();

  const ventureName = organizationProfile?.name || 'Your Venture';
  const industry = organizationProfile?.industry || 'Startup';
  const location = organizationProfile?.cityTown ? `${organizationProfile.cityTown}, ${organizationProfile.district}` : 'India';
  const contact = organizationProfile?.contactNumber || 'Contact details not set';

  // Production messages for video generation
  const productionSteps = [
    "Analyzing brand narrative...",
    "Storyboarding cinematic sequences...",
    "Rendering visual assets...",
    "Applying professional color grading...",
    "Finalizing commercial cut...",
    "Encoding high-definition stream..."
  ];

  // Pre-fill requirements if empty to make the ad "ready" immediately
  useEffect(() => {
    if (!requirements && organizationProfile) {
      setRequirements(`A premium, high-impact promotional campaign for ${ventureName} operating in the ${industry} sector. Targeting the ${location} market. Contact us at ${contact} for exclusive deals.`);
    }
  }, [organizationProfile, ventureName, industry, location, contact]);

  // Video Generation Progress Simulator
  useEffect(() => {
    let interval: any;
    if (isLoading && adType === 'video') {
      interval = setInterval(() => {
        setVideoProductionStep((prev) => (prev + 1) % productionSteps.length);
      }, 15000); // Shift message every 15s during the long video render
    } else {
      setVideoProductionStep(0);
    }
    return () => clearInterval(interval);
  }, [isLoading, adType]);

  const handleGenerate = useCallback(async (e?: React.FormEvent, customReq?: string) => {
    if (e) e.preventDefault();
    
    const finalReq = customReq || requirements;
    if (!finalReq.trim()) {
      showNotification('Please define your creative requirements.', 'warning');
      return;
    }

    setIsLoading(true);
    setImageUrl(null);
    setVideoUrl(null);

    try {
      // Check for selected API Key if using Video (Veo)
      if (adType === 'video') {
        const hasKey = await (window as any).aistudio.hasSelectedApiKey();
        if (!hasKey) {
          showNotification('Video generation requires a selected API key for billing. Redirecting...', 'info');
          await (window as any).aistudio.openSelectKey();
          // After returning from dialog, we proceed assuming key selection was attempted
        }
      }

      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

      if (adType === 'video') {
        const videoPrompt = `A professional cinematic commercial video advertisement for a business named "${ventureName}". 
        Industry: ${industry}. 
        Setting: Professional environments in ${location}, India. 
        Requirements: ${finalReq}. 
        Visual Style: High-end corporate cinematography, fluid camera movements, and vibrant lighting. 
        The video must conclude with a professional text overlay showing the contact number: ${contact}.`;

        let operation = await ai.models.generateVideos({
          model: 'veo-3.1-fast-generate-preview',
          prompt: videoPrompt,
          config: {
            numberOfVideos: 1,
            resolution: '720p',
            aspectRatio: '16:9'
          }
        });

        while (!operation.done) {
          await new Promise(resolve => setTimeout(resolve, 10000));
          operation = await ai.operations.getVideosOperation({ operation: operation });
        }

        const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
        if (!downloadLink) throw new Error('Video production failed to yield a source URI.');
        
        const videoResponse = await fetch(`${downloadLink}&key=${process.env.API_KEY}`);
        const videoBlob = await videoResponse.blob();
        setVideoUrl(URL.createObjectURL(videoBlob));
        showNotification('Cinematic Commercial produced!', 'success');
      } else {
        const formatLabel = adType === 'brochure' ? 'Three-fold Marketing Brochure' : adType === 'poster' ? 'Promotional Event Poster' : 'Social Media Ad Template';
        const imagePrompt = `A professional, high-impact ${formatLabel} for a business named "${ventureName}". 
        Industry Sector: ${industry}. 
        Target Market: ${location}, India. 
        Contact Details to include: ${contact}.
        Specific Campaign Requirements: ${finalReq}.
        Design Style: Modern, clean, vibrant, and conversion-focused. Use professional marketing typography. 
        The visual should reflect a world-class Indian brand and CLEARLY display the business name and contact number: ${contact}.`;

        const response = await ai.models.generateContent({
          model: 'gemini-2.5-flash-image',
          contents: {
            parts: [{ text: imagePrompt }]
          },
          config: { 
            imageConfig: { 
              aspectRatio: adType === 'poster' ? "3:4" : adType === 'brochure' ? "16:9" : "1:1" 
            } 
          }
        });

        let foundImage = false;
        for (const part of response.candidates[0].content.parts) {
          if (part.inlineData) {
            setImageUrl(`data:${part.inlineData.mimeType};base64,${part.inlineData.data}`);
            foundImage = true;
            break;
          }
        }
        if (!foundImage) throw new Error('Generation completed but no image data was found.');
        showNotification('Advertisement synthesized!', 'success');
      }
    } catch (err: any) {
      if (err.message?.includes("Requested entity was not found.")) {
        showNotification('Security context reset. Please re-select your API key.', 'warning');
        await (window as any).aistudio.openSelectKey();
      } else {
        showNotification(err.message, 'error');
      }
    } finally {
      setIsLoading(false);
    }
  }, [adType, requirements, ventureName, industry, location, contact, showNotification]);

  const instantAdCopy = useMemo(() => {
    return `🚀 Looking for expert solutions in ${industry}?\n\nJoin ${ventureName} in ${location} and experience the future of the industry. We are committed to excellence and your growth.\n\n📞 Reach us at: ${contact}\n📍 Serving: ${location}\n#${ventureName.replace(/\s+/g, '')} #StartupIndia #${industry.split(' ')[0]}`;
  }, [ventureName, industry, location, contact]);

  const assetTypes = [
    { id: 'poster', label: 'Poster', icon: '🖼️', desc: 'Portrait for walls or events.' },
    { id: 'brochure', label: 'Brochure', icon: '📖', desc: 'Landscape for detail.' },
    { id: 'template', label: 'Social', icon: '📱', desc: 'Square for Instagram/FB.' },
    { id: 'video', label: 'Commercial', icon: '🎬', desc: 'Cinematic video ad (720p).' },
  ];

  return (
    <div className="space-y-8 pb-24 max-w-7xl mx-auto px-4">
      <Link to="/" className="inline-flex items-center text-[#E11D48] font-bold hover:underline mb-2 group">
        <svg className="w-5 h-5 mr-2 group-hover:-translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}><path d="M15 19l-7-7 7-7" strokeLinecap="round" strokeLinejoin="round"/></svg>
        Back to Dashboard
      </Link>

      {/* Hero Header */}
      <div className="bg-[#E11D48] p-10 md:p-14 rounded-[3.5rem] text-white shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-white/10 rounded-full -mr-48 -mt-48 blur-3xl animate-pulse"></div>
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-10">
          <div className="space-y-4">
            <div className="flex items-center space-x-5">
              <span className="p-4 bg-white/20 backdrop-blur-md rounded-3xl text-4xl shadow-xl">📢</span>
              <div>
                <h1 className="text-5xl font-black tracking-tighter">Ad Studio</h1>
                <div className="flex items-center space-x-2 mt-1">
                   <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse"></div>
                   <span className="text-[0.6rem] font-black uppercase tracking-[0.3em] text-rose-100">Ready for Launch</span>
                </div>
              </div>
            </div>
            <p className="text-xl font-medium opacity-95 max-w-xl leading-relaxed">
              Generating conversion-ready assets for <span className="font-black underline decoration-rose-300 decoration-4">{ventureName}</span> including cinematic commercial videos.
            </p>
          </div>
          
          <div className="bg-white/10 backdrop-blur-xl p-8 rounded-[3rem] border border-white/20 flex flex-col items-center shadow-inner text-center">
             <div className="text-[0.6rem] font-black uppercase tracking-[0.2em] mb-3 opacity-70">Multimedia Engine</div>
             <div className="text-lg font-black tracking-tight uppercase">Titan Video & Vision</div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Controls Column */}
        <div className="lg:col-span-5 space-y-8">
          <div className="bg-white dark:bg-dark-card-bg p-10 rounded-[3.5rem] border-2 border-gray-50 shadow-2xl transition-all">
            <h3 className="text-xl font-black mb-8 flex items-center">
              <span className="mr-3 text-2xl">⚡</span> Creative Brief
            </h3>

            {/* Profile Context Readout */}
            <div className="mb-10 p-6 bg-gray-50 dark:bg-dark-gray-800/50 rounded-[2rem] border-2 border-dashed border-gray-200 dark:border-dark-gray-700">
              <span className="text-[0.6rem] font-black uppercase tracking-widest text-gray-400 mb-4 block">Venture DNA Linked</span>
              <div className="grid grid-cols-2 gap-y-4 gap-x-6">
                 <div className="space-y-1">
                    <div className="text-[0.55rem] font-black text-rose-500 uppercase">Brand</div>
                    <div className="text-sm font-bold truncate">{ventureName}</div>
                 </div>
                 <div className="space-y-1">
                    <div className="text-[0.55rem] font-black text-rose-500 uppercase">Location</div>
                    <div className="text-sm font-bold truncate">{location}</div>
                 </div>
                 <div className="space-y-1">
                    <div className="text-[0.55rem] font-black text-rose-500 uppercase">Contact</div>
                    <div className="text-sm font-bold truncate">{contact}</div>
                 </div>
                 <div className="space-y-1">
                    <div className="text-[0.55rem] font-black text-rose-500 uppercase">Sector</div>
                    <div className="text-sm font-bold truncate">{industry}</div>
                 </div>
              </div>
            </div>

            <form onSubmit={handleGenerate} className="space-y-8">
              <div className="space-y-4">
                 <label className="text-[0.65rem] font-black uppercase tracking-widest text-gray-400 block ml-2">Select Asset Format</label>
                 <div className="grid grid-cols-4 gap-2">
                    {assetTypes.map(type => (
                      <button
                        key={type.id}
                        type="button"
                        onClick={() => { setAdType(type.id as any); setImageUrl(null); setVideoUrl(null); }}
                        className={`flex flex-col items-center justify-center p-3 rounded-2xl border-2 transition-all active:scale-95 ${adType === type.id ? 'bg-rose-50 border-rose-500 text-rose-600 shadow-md' : 'bg-white border-gray-100 text-gray-400 hover:border-rose-200'}`}
                      >
                        <span className="text-xl mb-1">{type.icon}</span>
                        <span className="text-[0.55rem] font-black uppercase text-center">{type.label}</span>
                      </button>
                    ))}
                 </div>
              </div>

              <div className="space-y-2">
                <label className="text-[0.65rem] font-black uppercase tracking-widest text-gray-400 block ml-2">Campaign Objectives</label>
                <textarea
                  value={requirements}
                  onChange={(e) => setRequirements(e.target.value)}
                  className="w-full p-6 bg-gray-50 border-2 border-transparent focus:border-rose-500 focus:bg-white outline-none min-h-[140px] text-base font-bold transition-all shadow-inner dark:bg-dark-gray-800 dark:border-dark-gray-700 dark:text-dark-text-primary rounded-[2rem] resize-none leading-relaxed"
                  placeholder="e.g. 'Flash sale offering 20% off all services'..."
                  disabled={isLoading}
                />
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-6 bg-[#E11D48] text-white font-black rounded-3xl hover:bg-rose-700 transition-all shadow-2xl active:scale-95 text-xl flex items-center justify-center space-x-4 group"
              >
                {isLoading ? (
                  <>
                    <div className="w-6 h-6 border-3 border-white/30 border-t-white rounded-full animate-spin"></div>
                    <span>{adType === 'video' ? 'Producing Film...' : 'Synthesizing...'}</span>
                  </>
                ) : (
                  <>
                    <span>Generate Ad {adType === 'video' ? 'Video' : 'Asset'}</span>
                    <svg className="w-6 h-6 group-hover:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}><path d="M13 5l7 7-7 7M5 12h14" /></svg>
                  </>
                )}
              </button>
              
              {adType === 'video' && !isLoading && (
                <p className="text-[0.6rem] text-center font-bold text-gray-400 uppercase tracking-widest px-4">
                  Note: Video generation may take 1-3 minutes. Ensure you have a paid API key selected.
                </p>
              )}
            </form>
          </div>

          <div className="bg-white dark:bg-dark-card-bg p-8 rounded-[3rem] border-2 border-gray-50 shadow-xl dark:border-dark-gray-800">
            <div className="flex items-center justify-between mb-6">
               <h4 className="text-sm font-black uppercase tracking-widest text-rose-500">Ad Copy Baseline</h4>
               <button 
                 onClick={() => { navigator.clipboard.writeText(instantAdCopy); showNotification('Copied to clipboard!', 'success'); }}
                 className="p-2 hover:bg-gray-100 rounded-lg transition-colors text-gray-400"
               >
                 <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" /></svg>
               </button>
            </div>
            <div className="p-6 bg-gray-50 dark:bg-dark-gray-900/50 rounded-2xl border border-gray-100 dark:border-dark-gray-800">
               <p className="text-sm font-medium text-text-secondary dark:text-dark-text-secondary whitespace-pre-wrap leading-relaxed italic">
                 {instantAdCopy}
               </p>
            </div>
          </div>
        </div>

        {/* Display Column */}
        <div className="lg:col-span-7">
          <div className="bg-white dark:bg-dark-card-bg rounded-[4.5rem] min-h-[650px] border-8 border-gray-50 shadow-3xl overflow-hidden relative flex flex-col items-center justify-center p-12 transition-all">
            {isLoading ? (
              <div className="flex flex-col items-center space-y-10 w-full max-w-md">
                <div className="relative">
                  <div className="w-48 h-48 bg-rose-100 rounded-full animate-ping blur-2xl opacity-40"></div>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <LoadingSpinner />
                  </div>
                </div>
                <div className="text-center space-y-6">
                   <div className="space-y-1">
                      <p className="text-[#E11D48] font-black text-2xl animate-pulse tracking-tighter uppercase">
                        {adType === 'video' ? 'Film Production Active' : 'Rendering Creative'}
                      </p>
                      <p className="text-text-muted font-bold text-xs uppercase tracking-widest">
                        {adType === 'video' ? 'Titan Veo Cinematic Engine' : `Optimizing for ${adType} Layout`}
                      </p>
                   </div>
                   
                   {adType === 'video' && (
                     <div className="space-y-4 animate-fadeIn">
                       <div className="w-full bg-gray-100 rounded-full h-1.5 dark:bg-dark-gray-800">
                         <div className="bg-rose-500 h-1.5 rounded-full transition-all duration-1000" style={{ width: `${((videoProductionStep + 1) / productionSteps.length) * 100}%` }}></div>
                       </div>
                       <p className="text-rose-600 font-black text-sm italic tracking-tight">
                         "{productionSteps[videoProductionStep]}"
                       </p>
                     </div>
                   )}
                </div>
              </div>
            ) : videoUrl ? (
              <div className="relative w-full h-full animate-fadeIn group">
                <div className="aspect-video w-full rounded-[3.5rem] overflow-hidden shadow-2xl">
                  <video 
                    src={videoUrl} 
                    controls 
                    autoPlay
                    className="w-full h-full object-cover" 
                  />
                </div>
                <div className="absolute -bottom-6 right-6">
                  <a
                    href={videoUrl}
                    download={`${ventureName.replace(/\s+/g, '-').toLowerCase()}-commercial.mp4`}
                    className="flex items-center space-x-3 px-8 py-4 bg-[#E11D48] text-white rounded-full shadow-4xl hover:scale-105 active:scale-95 transition-all border-4 border-white"
                  >
                    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}><path d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
                    <span className="font-black uppercase text-xs tracking-widest">Download MP4</span>
                  </a>
                </div>
              </div>
            ) : imageUrl ? (
              <div className="relative w-full h-full animate-fadeIn group flex flex-col items-center">
                <img 
                  src={imageUrl} 
                  alt={`${ventureName} Ad`} 
                  className="max-h-[500px] w-auto object-contain rounded-[3.5rem] shadow-2xl transition-transform duration-1000 group-hover:scale-[1.02]" 
                />
                <div className="mt-8">
                  <a
                    href={imageUrl}
                    download={`${ventureName.replace(/\s+/g, '-').toLowerCase()}-ad.png`}
                    className="flex items-center space-x-3 px-8 py-4 bg-white text-[#E11D48] rounded-full shadow-4xl hover:scale-105 active:scale-95 transition-all border-4 border-rose-50"
                  >
                    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}><path d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
                    <span className="font-black uppercase text-xs tracking-widest">Export Design</span>
                  </a>
                </div>
              </div>
            ) : (
              <div className="text-center space-y-10 animate-slideUp w-full max-w-lg">
                <div className="relative inline-block">
                  <div className="w-48 h-48 bg-gray-50 dark:bg-dark-gray-800 rounded-[4rem] flex items-center justify-center text-8xl shadow-inner border-4 border-dashed border-gray-100 dark:border-dark-gray-700">
                    🏗️
                  </div>
                  <div className="absolute -bottom-4 -right-4 w-20 h-20 bg-[#E11D48] rounded-3xl flex items-center justify-center text-white text-4xl shadow-2xl border-8 border-white dark:border-dark-card-bg">
                    ✨
                  </div>
                </div>
                <div className="space-y-6">
                  <div className="space-y-2">
                    <h3 className="text-4xl font-black text-text-primary dark:text-dark-text-primary tracking-tight uppercase">Ready to Synthesize</h3>
                    <p className="text-lg text-text-secondary dark:text-dark-text-secondary font-medium leading-relaxed">
                      Commercial Production Suite for <strong>{ventureName}</strong>.
                    </p>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                     <div className="p-4 bg-gray-50 rounded-2xl border border-gray-100 flex items-center space-x-3">
                        <span className="text-xl">🎬</span>
                        <div className="text-left"><div className="text-[0.5rem] font-black text-gray-400 uppercase">Mode</div><div className="text-xs font-bold">16:9 Cinema</div></div>
                     </div>
                     <div className="p-4 bg-gray-50 rounded-2xl border border-gray-100 flex items-center space-x-3">
                        <span className="text-xl">📍</span>
                        <div className="text-left"><div className="text-[0.5rem] font-black text-gray-400 uppercase">Context</div><div className="text-xs font-bold truncate">{location}</div></div>
                     </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdStudio;