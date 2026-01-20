import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import LoadingSpinner from '../components/LoadingSpinner';
import GroundingLinks from '../components/GroundingLinks';
import { getBusinessNews } from '../services/geminiService';
import { useNotification } from '../components/NotificationSystem';

interface NewsFeedProps {
  organizationProfile: any | null;
}

const NewsFeed: React.FC<NewsFeedProps> = ({ organizationProfile }) => {
  const [newsContent, setNewsContent] = useState<string>('');
  const [links, setLinks] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const { showNotification } = useNotification();

  const currentIndustry = organizationProfile?.industry || 'Startup';

  const fetchNews = useCallback(async (customQuery: string = '') => {
    setIsLoading(true);
    setError(null);
    try {
      const result = await getBusinessNews(currentIndustry, customQuery);
      setNewsContent(result.text);
      setLinks(result.links);
    } catch (err) {
      setError((err as Error).message);
      showNotification('Failed to fetch the latest briefings.', 'error');
    } finally {
      setIsLoading(false);
    }
  }, [currentIndustry, showNotification]);

  useEffect(() => {
    fetchNews();
  }, [fetchNews]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchNews(searchQuery);
  };

  const formatNewsToHtml = (markdown: string): string => {
    if (!markdown) return '';
    let html = markdown;
    // Format headers into stylish titles
    html = html.replace(/### (.*?)\n/g, '<div class="news-article mb-10 pb-10 border-b border-gray-100 dark:border-dark-gray-800 last:border-0"><h4 class="text-2xl font-black text-text-primary dark:text-dark-text-primary mb-3 tracking-tight group-hover:text-primary transition-colors">$1</h4>');
    // Handle dividers
    html = html.replace(/---/g, '</div>');
    // Handle bold text
    html = html.replace(/\*\*(.*?)\*\*/g, '<strong class="font-bold text-primary">$1</strong>');
    return html.replace(/\n/g, '<p class="text-text-secondary dark:text-dark-text-secondary font-medium leading-relaxed mb-4">$1</p>');
  };

  return (
    <div className="space-y-8 pb-32 max-w-5xl mx-auto px-4 animate-fadeIn">
      {/* Back Button */}
      <Link to="/" className="inline-flex items-center text-primary font-black hover:underline group">
        <svg className="w-5 h-5 mr-2 group-hover:-translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
          <path d="M15 19l-7-7 7-7" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
        Dashboard
      </Link>

      {/* Hero Header */}
      <div className="bg-[#3B82F6] p-10 md:p-14 rounded-[3.5rem] text-white shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-white/10 rounded-full -mr-40 -mt-40 blur-3xl animate-pulse"></div>
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-8">
          <div className="space-y-4">
            <div className="flex items-center space-x-5">
              <div className="w-16 h-16 bg-white/20 backdrop-blur-md rounded-2xl flex items-center justify-center text-4xl shadow-lg border border-white/20">📰</div>
              <div>
                <h1 className="text-4xl font-black tracking-tight">Industry Pulse</h1>
                <div className="flex items-center space-x-2 mt-1">
                  <span className="text-[0.65rem] font-black uppercase tracking-[0.2em] opacity-80">Sector Intel: {currentIndustry}</span>
                </div>
              </div>
            </div>
            <p className="text-lg font-medium opacity-90 max-w-xl leading-relaxed">
              Curating high-signal market intelligence and policy shifts for your venture.
            </p>
          </div>
          
          <div className="bg-white/10 backdrop-blur-xl p-6 rounded-[2.5rem] border border-white/20 flex flex-col items-center">
             <div className="text-[0.6rem] font-black uppercase tracking-widest mb-2 opacity-70">Feed Status</div>
             <div className="flex items-center space-x-2">
               <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse"></div>
               <span className="text-sm font-black">LIVE STREAMING</span>
             </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Search & Filters Sidebar */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-card-bg p-8 rounded-[2.5rem] border border-gray-100 shadow-xl dark:bg-dark-card-bg dark:border-dark-gray-700">
            <h3 className="text-lg font-black mb-6 flex items-center">
              <span className="mr-3">🔍</span> Intel Search
            </h3>
            <form onSubmit={handleSearch} className="space-y-4">
              <div className="relative">
                <input
                  type="text"
                  className="w-full p-5 bg-gray-50 border-2 border-transparent rounded-2xl focus:border-primary focus:bg-white outline-none text-text-primary dark:bg-dark-gray-800 dark:border-dark-gray-700 dark:text-dark-text-primary font-bold text-sm shadow-inner"
                  placeholder="Keyword or company..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-4 bg-primary text-white font-black rounded-2xl hover:bg-primary-dark transition-all shadow-lg active:scale-95 disabled:opacity-50"
              >
                {isLoading ? 'Scanning...' : 'Refresh Briefing'}
              </button>
            </form>

            <div className="mt-8 pt-8 border-t border-gray-100 dark:border-dark-gray-800">
               <h4 className="text-[0.65rem] font-black text-gray-400 uppercase tracking-widest mb-4">Popular Topics</h4>
               <div className="flex flex-wrap gap-2">
                 {['Funding Rounds', 'M&A', 'Policy Updates', 'Tech Trends'].map(tag => (
                   <button 
                    key={tag}
                    onClick={() => { setSearchQuery(tag); fetchNews(tag); }}
                    className="px-4 py-2 bg-gray-50 text-[0.6rem] font-black uppercase tracking-widest rounded-full hover:bg-primary/10 hover:text-primary transition-all dark:bg-dark-gray-800"
                   >
                     {tag}
                   </button>
                 ))}
               </div>
            </div>
          </div>
        </div>

        {/* News Content Area */}
        <div className="lg:col-span-8">
          {isLoading ? (
            <div className="py-32 flex flex-col items-center justify-center bg-card-bg rounded-[3.5rem] border-2 border-dashed border-gray-100 dark:bg-dark-card-bg dark:border-dark-gray-800">
              <LoadingSpinner />
              <p className="mt-6 text-primary font-black text-lg animate-pulse uppercase tracking-[0.3em]">Decoding News Cycles...</p>
            </div>
          ) : error ? (
            <div className="p-12 bg-red-50 border-4 border-dashed border-red-200 rounded-[3.5rem] text-center space-y-4 dark:bg-red-950/20 dark:border-red-900/30">
              <span className="text-5xl">📡</span>
              <h3 className="text-2xl font-black text-red-600">Signal Interrupted</h3>
              <p className="text-red-500 font-medium max-w-md mx-auto">{error}</p>
              <button onClick={() => fetchNews()} className="px-10 py-4 bg-red-600 text-white font-black rounded-2xl shadow-xl active:scale-95 transition-all">Re-sync Feed</button>
            </div>
          ) : (
            <div className="space-y-8">
              <div className="bg-card-bg rounded-[3.5rem] shadow-2xl border border-gray-100 overflow-hidden dark:bg-dark-card-bg dark:border-dark-gray-700">
                <div className="p-10 md:p-14">
                  <div className="flex items-center justify-between mb-12">
                     <div className="flex items-center space-x-3">
                        <div className="w-2 h-8 bg-primary rounded-full"></div>
                        <h3 className="text-3xl font-black text-text-primary dark:text-dark-text-primary tracking-tight">Latest Briefings</h3>
                     </div>
                     <span className="text-[0.6rem] font-black text-emerald-500 uppercase tracking-widest bg-emerald-50 px-4 py-2 rounded-full dark:bg-emerald-950/30">New Intel Loaded</span>
                  </div>
                  
                  <div 
                    className="news-feed-container text-text-primary dark:text-dark-text-primary"
                    dangerouslySetInnerHTML={{ __html: formatNewsToHtml(newsContent) }}
                  />

                  {links.length > 0 && (
                    <div className="mt-12 pt-12 border-t border-gray-100 dark:border-dark-gray-800">
                      <h5 className="text-[0.65rem] font-black text-gray-400 uppercase tracking-[0.3em] mb-8">Verified Reference Portals</h5>
                      <GroundingLinks links={links} />
                    </div>
                  )}
                </div>
              </div>
              
              <div className="text-center py-10 opacity-60">
                <p className="text-sm font-bold text-gray-400 italic">"Information is the currency of the bold founder. Stay briefed."</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default NewsFeed;