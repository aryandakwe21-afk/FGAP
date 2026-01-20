import React, { useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import LoadingSpinner from '../components/LoadingSpinner';
import DownloadButton from '../components/DownloadButton';
import { GoogleGenAI } from '@google/genai';
import { useNotification } from '../components/NotificationSystem';

interface InvestmentStrategistProps {
  organizationProfile: any | null;
}

const formatMarkdownToHtml = (markdown: string): string => {
  if (!markdown) return '';
  let html = markdown.replace(/\*\*(.*?)\*\*/g, '<strong class="font-black text-emerald-900 dark:text-emerald-100">$1</strong>');
  
  // Custom headers
  html = html.replace(/^# (.*$)/gm, '<h1 class="text-3xl font-black text-emerald-700 mt-8 mb-4">$1</h1>');
  html = html.replace(/^## (.*$)/gm, '<h2 class="text-2xl font-black text-emerald-600 mt-6 mb-3">$1</h2>');
  html = html.replace(/^### (.*$)/gm, '<h3 class="text-xl font-bold text-emerald-500 mt-5 mb-2">$1</h3>');

  const blocks = html.split(/(?:\r?\n){2,}/); 
  let processedBlocks: string[] = [];
  blocks.forEach(block => {
    let currentBlock = block.trim();
    if (!currentBlock) return;
    if (currentBlock.startsWith('- ') || currentBlock.startsWith('* ')) {
      const listItems = currentBlock.split('\n').filter(line => line.startsWith('- ') || line.startsWith('* '));
      processedBlocks.push(`<ul class="list-disc ml-6 space-y-3 mb-6">${listItems.map(item => `<li class="text-slate-600 dark:text-slate-400 font-medium leading-relaxed">${item.substring(2).trim()}</li>`).join('')}</ul>`);
    } else {
      processedBlocks.push(`<p class="mb-5 leading-relaxed text-slate-700 dark:text-slate-300 font-medium text-lg">${currentBlock.replace(/\n/g, '<br/>')}</p>`);
    }
  });
  return processedBlocks.join('\n');
};

const InvestmentStrategist: React.FC<InvestmentStrategistProps> = ({ organizationProfile }) => {
  const [amount, setAmount] = useState<string>('');
  const [output, setOutput] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { showNotification } = useNotification();

  const orgName = organizationProfile?.name || 'Your Venture';
  const legalForm = organizationProfile?.legalForm || 'Entity';

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount.trim() || isNaN(Number(amount))) {
      showNotification('Please enter a valid investment amount.', 'warning');
      return;
    }

    setIsLoading(true);
    setOutput(null);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
      // NEW PROMPT: Simple language, focus on Legal Form only, includes Share Market/Mutual Funds
      const prompt = `Act as a simple and direct Investment Advisor for an Indian Founder. 
      Venture Name: "${orgName}". 
      Legal Form of Business: "${legalForm}". 
      Amount to Invest: INR ${amount}.

      IMPORTANT: Ignore the industry sector. Focus only on the legal structure and the capital amount.

      Provide a dead-simple Investment Guide with these sections:
      1. **How to Invest (Business vs. Markets)**: Split advice between reinvesting in company operations vs. external markets like Share Market and Mutual Funds.
      2. **Where to Invest**: List specific simple options (e.g., Index Funds, Liquid Mutual Funds for treasury, or hiring key staff) based on the INR ${amount} scale.
      3. **Why to Invest**: Explain the benefit of this specific allocation for a ${legalForm} structure.
      4. **The Pros & Cons**: Be very clear about the risks of the Share Market vs. the safety of Debt/FDs. List 3 Pros and 3 Cons.
      
      **DISCLAIMER**: Add a prominent note that this is AI-guided logic and not a guaranteed financial return. 
      
      **FORMAT**: Use simple English, bold headers, and short bullet points. Avoid complex financial jargon.`;

      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt,
        config: { temperature: 0.7 }
      });

      setOutput(response.text || '');
      showNotification("Capital architecture synthesized!", "success");
    } catch (err: any) {
      showNotification(err.message, 'error');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-8 pb-32 animate-fadeIn max-w-5xl mx-auto px-4">
      <Link to="/" className="inline-flex items-center text-emerald-800 dark:text-emerald-200 font-black hover:underline mb-2 group">
        <svg className="w-5 h-5 mr-2 group-hover:-translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}><path d="M15 19l-7-7 7-7" /></svg>
        Dashboard
      </Link>

      {/* Hero Header */}
      <div className="bg-emerald-600 p-12 rounded-[4rem] text-white shadow-3xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-white/10 rounded-full blur-3xl animate-pulse -mr-32 -mt-32"></div>
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-8">
          <div className="space-y-4">
            <div className="flex items-center space-x-6">
              <div className="w-20 h-20 bg-white/20 rounded-3xl flex items-center justify-center text-5xl">🏦</div>
              <div>
                <h1 className="text-4xl font-black tracking-tight">Capital Architect</h1>
                <span className="text-[0.6rem] font-black uppercase tracking-[0.3em] bg-emerald-400/30 px-3 py-1 rounded-full mt-2 inline-block border border-white/20">Treasury & Growth Advisor</span>
              </div>
            </div>
            <p className="text-xl font-medium opacity-90 max-w-2xl leading-relaxed">
              Simple advice for <span className="font-black underline decoration-white/40">{orgName}</span>. Planning your reinvestment and market portfolio based on your <span className="font-bold">{legalForm}</span> status.
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Input Column */}
        <div className="lg:col-span-4">
          <div className="bg-white p-10 rounded-[3rem] shadow-xl border border-gray-100 dark:bg-dark-card-bg dark:border-dark-gray-800 transition-all">
            <h3 className="text-2xl font-black mb-8 flex items-center text-emerald-600">
               <span className="mr-3 text-3xl">💰</span> Your Capital
            </h3>

            {/* Context Summary Card - Simplified */}
            <div className="mb-8 p-6 bg-emerald-50 rounded-2xl border-2 border-dashed border-emerald-100 dark:bg-emerald-950/20 dark:border-emerald-900/30">
               <div className="grid grid-cols-1 gap-4">
                  <div className="space-y-1">
                    <span className="text-[0.6rem] font-black uppercase tracking-widest text-emerald-500">Legal Form</span>
                    <p className="text-sm font-bold truncate">{legalForm}</p>
                  </div>
                  <div className="space-y-1">
                    <span className="text-[0.55rem] font-bold text-gray-400 uppercase tracking-widest italic">Note: Industry is ignored for general capital advice.</span>
                  </div>
               </div>
            </div>

            <form onSubmit={handleGenerate} className="space-y-8">
              <div className="space-y-2">
                <label className="text-[0.65rem] font-black uppercase tracking-widest text-gray-400 block ml-2">How much do you want to invest? (INR)</label>
                <div className="relative">
                  <span className="absolute left-6 top-1/2 -translate-y-1/2 text-2xl font-black text-gray-300">₹</span>
                  <input
                    type="text"
                    className="w-full pl-12 pr-6 py-6 bg-gray-50 border-2 border-transparent focus:border-emerald-600 focus:bg-white outline-none rounded-[2rem] text-2xl font-black text-slate-800 dark:bg-dark-gray-800 dark:text-white shadow-inner transition-all"
                    placeholder="Enter amount..."
                    value={amount}
                    onChange={(e) => setAmount(e.target.value.replace(/[^0-9]/g, ''))}
                    disabled={isLoading}
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading || !amount}
                className="w-full py-6 bg-emerald-600 text-white font-black rounded-3xl hover:bg-emerald-700 shadow-2xl active:scale-95 disabled:opacity-50 text-xl flex items-center justify-center space-x-4"
              >
                {isLoading ? (
                  <>
                    <div className="w-6 h-6 border-4 border-white/20 border-t-white rounded-full animate-spin"></div>
                    <span>Calculating...</span>
                  </>
                ) : (
                  <span>Get Simple Advice</span>
                )}
              </button>
            </form>
          </div>
        </div>

        {/* Output Column */}
        <div className="lg:col-span-8 space-y-8">
          {output ? (
            <div className="space-y-8 animate-slideUp">
               <div className="bg-white p-10 md:p-14 rounded-[4rem] shadow-2xl border-4 border-emerald-50 dark:bg-dark-card-bg dark:border-dark-gray-800">
                  <div className="flex items-center justify-between mb-10 border-b pb-6 dark:border-dark-gray-700">
                    <div className="space-y-1">
                       <h4 className="text-2xl font-black text-emerald-600 uppercase tracking-tighter">Your Simple Roadmap</h4>
                       <span className="text-[0.6rem] font-bold text-gray-400 uppercase tracking-widest">Plan for ₹{Number(amount).toLocaleString()}</span>
                    </div>
                    <DownloadButton content={output} filename="investment-roadmap.md" label="Save Plan" />
                  </div>
                  <div 
                    className="prose prose-emerald max-w-none text-text-primary dark:text-dark-text-primary mb-10" 
                    dangerouslySetInnerHTML={{ __html: formatMarkdownToHtml(output) }} 
                  />
                  
                  <div className="mt-12 p-8 bg-amber-50 rounded-[2.5rem] border-2 border-dashed border-amber-200 dark:bg-amber-950/10 dark:border-amber-900/30">
                    <div className="flex items-start space-x-4">
                       <span className="text-2xl">⚠️</span>
                       <div className="space-y-1">
                          <h5 className="text-[0.65rem] font-black text-amber-700 uppercase tracking-widest">Read Carefully</h5>
                          <p className="text-sm font-bold text-amber-600 italic leading-relaxed">
                            Market investments (Shares, Mutual Funds) carry risk. Never invest money you cannot afford to lose. This AI advice is for educational purposes only.
                          </p>
                       </div>
                    </div>
                  </div>
               </div>
            </div>
          ) : (
            <div className="h-full min-h-[550px] flex flex-col items-center justify-center bg-gray-50 rounded-[4rem] border-4 border-dashed border-gray-100 dark:bg-dark-gray-800/50 dark:border-dark-gray-700 p-12 text-center group">
               <div className="relative mb-10">
                  <div className="text-[10rem] opacity-10 grayscale group-hover:opacity-20 group-hover:scale-110 transition-all duration-700">🏛️</div>
                  <div className="absolute inset-0 flex items-center justify-center">
                     <span className="text-6xl group-hover:animate-bounce">📉</span>
                  </div>
               </div>
               <h3 className="text-3xl font-black text-gray-300 dark:text-dark-gray-600 uppercase tracking-tight">System Ready</h3>
               <p className="text-gray-400 dark:text-dark-gray-500 font-bold max-w-sm mt-4 leading-relaxed">
                 Enter your capital amount on the left to see how to balance business growth with Share Market and Mutual Fund investments.
               </p>
            </div>
          )}
        </div>
      </div>
      
      <div className="pt-20 text-center opacity-30">
        <p className="text-[0.6rem] font-mono uppercase tracking-[0.4em]">Investment Engine v2.5 • Simple Mode Active</p>
      </div>
    </div>
  );
};

export default InvestmentStrategist;