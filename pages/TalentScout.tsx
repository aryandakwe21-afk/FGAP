
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import AIBusinessAdvisor from './AIBusinessAdvisor';

interface TalentScoutProps {
  organizationProfile: any | null;
}

const ADVISORS = [
  { 
    id: 'hr', 
    name: 'Kavita', 
    role: 'HR Director', 
    icon: '👩‍💼', 
    color: 'bg-indigo-600', 
    borderColor: 'border-indigo-100',
    lightColor: 'bg-indigo-50',
    textColor: 'text-indigo-700',
    prompt: 'You are Kavita, an expert HR Director in India. Focus on hiring strategies, team culture, employee retention, and building a world-class workspace. Use professional yet warm Indian English.',
    strategies: [
      { title: "Talent Acquisition", desc: "Focus on 'Cultural Fit' over skills for first 10 hires. Use LinkedIn and specialized tech communities like eChai." },
      { title: "Retention Strategy", desc: "Implement a transparent ESOP policy early to align founder and employee long-term interests." },
      { title: "Compliance", desc: "Ensure PF/ESI registrations are handled from month 1 to avoid heavy penalties in Managing stage." }
    ]
  },
  { 
    id: 'marketing', 
    name: 'Ananya', 
    role: 'Marketing Lead', 
    icon: '📢', 
    color: 'bg-blue-600', 
    borderColor: 'border-blue-100',
    lightColor: 'bg-blue-50',
    textColor: 'text-blue-700',
    prompt: 'You are Ananya, a high-growth Marketing Lead. Focus on customer acquisition, brand storytelling, digital marketing trends in India, and viral growth strategies. Speak with energy and data-driven insights.',
    strategies: [
      { title: "Zero-Cost Branding", desc: "Leverage the founder's LinkedIn for thought leadership. Authentic 'Build in Public' content drives high organic trust." },
      { title: "Hyper-Local SEO", desc: "For Indian markets, focus on regional language keywords if targeting Tier 2 and Tier 3 cities." },
      { title: "Performance Ads", desc: "Start with small daily budgets on Meta/Instagram before scaling. Focus on High Intent Retargeting." }
    ]
  },
  { 
    id: 'finance', 
    name: 'Vikram', 
    role: 'CFO', 
    icon: '💰', 
    color: 'bg-emerald-600', 
    borderColor: 'border-emerald-100',
    lightColor: 'bg-emerald-50',
    textColor: 'text-emerald-700',
    prompt: 'You are Vikram, a sharp CFO and financial strategist. Focus on burn rate, fundraising rounds, financial planning, unit economics, and P&L optimization. Be precise, cautious, and strategic.',
    strategies: [
      { title: "Burn Management", desc: "Maintain at least 18 months of runway. Review fixed costs every quarter to eliminate 'Ghost Expenses'." },
      { title: "Unit Economics", desc: "Focus on LTV/CAC ratio. Ensure your contribution margin is positive before scaling acquisition spend." },
      { title: "Tax Efficiency", desc: "Ensure you are registered under Startup India for Section 80-IAC tax exemptions." }
    ]
  },
  { 
    id: 'tech', 
    name: 'Siddharth', 
    role: 'CTO', 
    icon: '💻', 
    color: 'bg-slate-700', 
    borderColor: 'border-slate-200',
    lightColor: 'bg-slate-50',
    textColor: 'text-slate-700',
    prompt: 'You are Siddharth, a veteran CTO. Focus on tech stack selection, product roadmap, scaling engineering teams, security, and technical debt. Speak in clear, engineering-focused terminology.',
    strategies: [
      { title: "Scalable Architecture", desc: "Use Serverless (AWS Lambda/Vercel) for early MVP to minimize DevOps overhead and costs." },
      { title: "Technical Debt", desc: "Document code and APIs early. 20% of every sprint should be dedicated to refactoring." },
      { title: "Data Security", desc: "Implement SOC2 compliance frameworks early if handling enterprise or sensitive financial data." }
    ]
  },
  { 
    id: 'legal', 
    name: 'Advait', 
    role: 'Legal Counsel', 
    icon: '⚖️', 
    color: 'bg-purple-700', 
    borderColor: 'border-purple-100',
    lightColor: 'bg-purple-50',
    textColor: 'text-purple-700',
    prompt: 'You are Advait, a corporate legal counsel specializing in Indian startups. Focus on compliance, founder agreements, IP protection, and regulatory safety. Be thorough, clear, and protective of the venture.',
    strategies: [
      { title: "IP Protection", desc: "Ensure all employees sign 'Assignment of IP' agreements. Register your trademark in Class 9/35/42." },
      { title: "Founder Vesting", desc: "Implement a 4-year vesting schedule with a 1-year cliff to protect equity from early exits." },
      { title: "Data Privacy", desc: "Draft a clear Privacy Policy and Terms of Service that complies with the Digital Personal Data Protection (DPDP) Act." }
    ]
  },
];

const TalentScout: React.FC<TalentScoutProps> = ({ organizationProfile }) => {
  const [selectedAdvisor, setSelectedAdvisor] = useState(ADVISORS[0]);
  const [activeTab, setActiveTab] = useState<'strategies' | 'consult'>('strategies');
  const advisorVoice = localStorage.getItem('foundersGuru_advisorVoice') || 'Rohan';

  return (
    <div className="space-y-10 pb-32 animate-fadeIn max-w-5xl mx-auto px-4">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <Link to="/" className="inline-flex items-center text-primary font-black hover:underline group">
          <svg className="w-5 h-5 mr-2 group-hover:-translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}><path d="M15 19l-7-7 7-7" strokeLinecap="round" strokeLinejoin="round"/></svg>
          Dashboard
        </Link>
        <div className="flex items-center space-x-2 bg-gray-100 p-1 rounded-2xl dark:bg-dark-gray-800">
           <button 
             onClick={() => setActiveTab('strategies')}
             className={`px-6 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${activeTab === 'strategies' ? 'bg-white shadow-md text-primary dark:bg-dark-card-bg' : 'text-gray-400'}`}
           >
             Strategy Brief
           </button>
           <button 
             onClick={() => setActiveTab('consult')}
             className={`px-6 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${activeTab === 'consult' ? 'bg-white shadow-md text-primary dark:bg-dark-card-bg' : 'text-gray-400'}`}
           >
             Live Consultation
           </button>
        </div>
      </div>

      {/* Header: Executive Profile */}
      <div className={`${selectedAdvisor.color} p-12 rounded-[4rem] text-white shadow-3xl relative overflow-hidden transition-all duration-700`}>
        <div className="absolute top-0 right-0 w-96 h-96 bg-white/10 rounded-full -mr-48 -mt-48 blur-3xl animate-pulse"></div>
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-12">
          <div className="flex items-center space-x-8">
            <div className="w-28 h-28 bg-white/20 backdrop-blur-2xl rounded-[2.5rem] flex items-center justify-center text-6xl shadow-2xl border border-white/20">
              {selectedAdvisor.icon}
            </div>
            <div className="space-y-1">
              <h1 className="text-5xl font-black tracking-tighter leading-tight">{selectedAdvisor.name}</h1>
              <div className="flex items-center space-x-3">
                <span className="px-4 py-1 bg-white/20 text-white text-[0.7rem] font-black uppercase tracking-[0.2em] rounded-full backdrop-blur-md">
                  {selectedAdvisor.role}
                </span>
                <span className="text-xs font-bold opacity-70 italic tracking-wide">Executive Board Member</span>
              </div>
            </div>
          </div>
          
          <div className="bg-white/10 backdrop-blur-3xl p-8 rounded-[3rem] border border-white/10 flex flex-col items-center">
             <div className="text-[0.65rem] font-black uppercase tracking-[0.3em] mb-4 opacity-70">Advisory Status</div>
             <div className="flex items-center space-x-3">
               <div className="w-3 h-3 bg-emerald-400 rounded-full animate-ping"></div>
               <span className="text-lg font-black tracking-tight uppercase">Ready for Briefing</span>
             </div>
          </div>
        </div>
      </div>

      {/* Side-by-side Layout for Large Screens */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        {/* Navigation Sidebar */}
        <div className="lg:col-span-3 space-y-4">
          <h4 className="text-[0.65rem] font-black text-gray-400 uppercase tracking-[0.3em] ml-4 mb-4">Board Members</h4>
          <div className="flex flex-col gap-3">
            {ADVISORS.map(adv => (
              <button
                key={adv.id}
                onClick={() => setSelectedAdvisor(adv)}
                className={`group flex items-center space-x-4 p-5 rounded-[2rem] transition-all border-2 active:scale-95 ${
                  selectedAdvisor.id === adv.id 
                  ? `${adv.borderColor} ${adv.lightColor} border-current ${adv.textColor} shadow-lg dark:bg-dark-card-bg` 
                  : 'bg-white border-transparent text-gray-400 hover:bg-gray-50 dark:bg-dark-card-bg'
                }`}
              >
                <span className="text-2xl group-hover:scale-110 transition-transform">{adv.icon}</span>
                <div className="text-left">
                  <div className="text-sm font-black tracking-tight">{adv.name}</div>
                  <div className="text-[0.6rem] font-bold uppercase opacity-60 tracking-widest">{adv.role.split(' ')[0]}</div>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Content Area */}
        <div className="lg:col-span-9 animate-slideUp" key={selectedAdvisor.id}>
          {activeTab === 'strategies' ? (
            <div className="space-y-8">
              <div className="flex items-center space-x-4">
                <span className={`text-2xl font-black ${selectedAdvisor.textColor}`}>Strategic Playbook</span>
                <div className="h-0.5 bg-gray-100 flex-grow dark:bg-dark-gray-800"></div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-1 gap-6">
                {selectedAdvisor.strategies.map((strat, idx) => (
                  <div key={idx} className="bg-white p-8 rounded-[3rem] border-2 border-gray-50 shadow-sm hover:shadow-xl transition-all duration-500 group dark:bg-dark-card-bg dark:border-dark-gray-800">
                    <div className="flex items-start gap-6">
                      <div className={`w-14 h-14 ${selectedAdvisor.lightColor} rounded-2xl flex items-center justify-center text-2xl group-hover:scale-110 transition-transform shrink-0`}>
                        {idx === 0 ? '🎯' : idx === 1 ? '⚡' : '🛡️'}
                      </div>
                      <div className="space-y-2">
                        <h5 className={`text-xl font-black tracking-tight ${selectedAdvisor.textColor}`}>{strat.title}</h5>
                        <p className="text-text-secondary dark:text-dark-text-secondary font-medium leading-relaxed">
                          {strat.desc}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className={`${selectedAdvisor.lightColor} p-10 rounded-[3.5rem] border-2 border-dashed ${selectedAdvisor.borderColor} text-center space-y-6`}>
                <h4 className={`text-2xl font-black ${selectedAdvisor.textColor}`}>Need Custom Advice?</h4>
                <p className="text-text-secondary font-medium max-w-xl mx-auto">
                  Ask {selectedAdvisor.name} specific questions about <strong>{organizationProfile?.name || 'your venture'}</strong> in a secure private session.
                </p>
                <button 
                  onClick={() => setActiveTab('consult')}
                  className={`${selectedAdvisor.color} text-white px-12 py-5 rounded-2xl font-black text-lg shadow-xl hover:opacity-90 active:scale-95 transition-all`}
                >
                  Start Private Consultation
                </button>
              </div>
            </div>
          ) : (
            <div className="animate-fadeIn">
              <div className="flex items-center justify-between mb-8">
                 <div className="space-y-1">
                   <h3 className={`text-2xl font-black ${selectedAdvisor.textColor}`}>Direct Consultation</h3>
                   <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Encrypted Advisory Line</p>
                 </div>
                 <div className="flex items-center space-x-2">
                    <span className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse"></span>
                    <span className="text-[0.6rem] font-black text-emerald-500 uppercase tracking-widest">Active Connection</span>
                 </div>
              </div>
              <AIBusinessAdvisor 
                advisorVoice={advisorVoice} 
                organizationProfile={{ 
                  ...organizationProfile, 
                  customPrompt: selectedAdvisor.prompt 
                }} 
                showBackLink={false}
              />
            </div>
          )}
        </div>
      </div>

      {/* Institutional Note */}
      <div className="pt-16 border-t border-gray-100 dark:border-dark-gray-800 text-center">
        <p className="text-gray-400 font-bold text-sm italic max-w-2xl mx-auto">
          "The best founders don't have all the answers; they have the best advisors. Consult your virtual board frequently to maintain strategic clarity."
        </p>
      </div>
    </div>
  );
};

export default TalentScout;
