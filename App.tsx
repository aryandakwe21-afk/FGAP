import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { HashRouter as Router, Routes, Route, Link, useLocation, useNavigate, Navigate } from 'react-router-dom';
import IdeaGenerator from './pages/IdeaGenerator';
import MarketResearch from './pages/MarketResearch';
import AIBusinessAdvisor from './pages/AIBusinessAdvisor';
import BusinessPlanMaker from './pages/BusinessPlanMaker';
import VisualsStudio from './pages/VisualsStudio';
import Settings from './pages/Settings';
import OrganizationProfilePage from './pages/OrganizationProfilePage';
import LoginPage from './pages/LoginPage';
import LandingPage from './pages/LandingPage';
import BusinessStageSelection from './pages/BusinessStageSelection';
import NavCard from './components/NavCard';
import LegalComplianceChecklist from './pages/LegalComplianceChecklist';
import ResourceHub from './pages/ResourceHub';
import CoFounderAI from './pages/CoFounderAI';
import NewsFeed from './pages/NewsFeed';
import PitchDeckAssistant from './pages/PitchDeckAssistant';
import InvestorConnect from './pages/InvestorConnect';
import LearningHub from './pages/LearningHub';
import MarketingGenius from './pages/MarketingGenius';
import TalentScout from './pages/TalentScout';
import ExpansionArchitect from './pages/ExpansionArchitect';
import VentureShield from './pages/ExpansionScout'; 
import GrowthPulse from './pages/GrowthPulse';
import AdStudio from './pages/AdStudio';
import InvestmentStrategist from './pages/InvestmentStrategist';
import { Feature, BusinessStage } from './types';

const PowerIcon: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className={className}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15m3 0l3-3m0 0l-3-3m3 3H9" />
  </svg>
);

const SettingsIcon: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className={className}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
    <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
  </svg>
);

const UserIcon: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className={className}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M17.982 18.725A7.488 7.488 0 0012 15.75a7.488 7.488 0 00-5.982 2.975m11.963 0a9 9 0 10-11.963 0m11.963 0A8.966 8.966 0 0112 21a8.966 8.966 0 01-5.982-2.275M15 9.75a3 3 0 11-6 0 3 3 0 016 0z" />
  </svg>
);

const AppLayout: React.FC<{
  onLogout: () => void;
  organizationProfile: any | null;
  businessStage: string | null;
  onSaveProfile: (profile: any) => void;
  currentLanguage: string;
  onLanguageChange: (lang: string) => void;
  selectedAdvisorVoice: any;
  onAdvisorVoiceChange: (voice: any) => void;
  currentTheme: any;
  onThemeChange: (theme: any) => void;
}> = ({ 
  onLogout, 
  organizationProfile, 
  onSaveProfile,
  businessStage,
  currentLanguage,
  onLanguageChange,
  selectedAdvisorVoice,
  onAdvisorVoiceChange,
  currentTheme,
  onThemeChange,
}) => {
  const location = useLocation();
  const navigate = useNavigate();
  const isHomePage = location.pathname === '/';

  const highlightedOrgName = organizationProfile?.name || 'My Venture';

  const indianQuotes = useMemo(() => [
    { text: "Think big, think fast, think ahead. Ideas are no one's monopoly.", author: "Dhirubhai Ambani", source: "Reliance Industries AGM" },
    { text: "I don't believe in taking right decisions. I take decisions and then make them right.", author: "Ratan Tata", source: "Global Business Summit" },
    { text: "Performance leads to recognition. Recognition leads to respect. Respect leads to power.", author: "Narayana Murthy", source: "Infosys" },
    { text: "If you want to walk far, walk together.", author: "Ratan Tata", source: "TATA Group" },
    { text: "My advice to entrepreneurs is to have a dream, but also to have the stamina to see it through.", author: "Kiran Mazumdar-Shaw", source: "Biocon" },
  ], []);

  const randomQuote = useMemo(() => {
    return indianQuotes[Math.floor(Math.random() * indianQuotes.length)] || indianQuotes[0];
  }, [indianQuotes]);

  const stageObjective = useMemo(() => {
    switch (businessStage) {
      case BusinessStage.IDEA: return { title: "Validate Your Vision", hint: "Verify your market hypothesis before building.", color: 'from-amber-400 to-orange-500', accent: 'bg-amber-100 text-amber-700', tag: 'Discovery' };
      case BusinessStage.MVP: return { title: "Scale the Prototype", hint: "Secure your first traction and handle compliance.", color: 'from-indigo-600 to-blue-700', accent: 'bg-indigo-100 text-indigo-700', tag: 'Execution' };
      case BusinessStage.GROWTH: return { title: "Aggressive Expansion", hint: "Optimize acquisition and unit economics.", color: 'from-emerald-500 to-teal-600', accent: 'bg-emerald-100 text-emerald-700', tag: 'Momentum' };
      case BusinessStage.ESTABLISHED: return { title: "Corporate Governance", hint: "Refine governance and operational excellence.", color: 'from-slate-700 to-slate-900', accent: 'bg-slate-100 text-slate-700', tag: 'Stability' };
      default: return { title: "Build your Empire", hint: "Step by step, day by day.", color: 'from-slate-700 to-slate-900', accent: 'bg-slate-100 text-slate-700', tag: 'Active' };
    }
  }, [businessStage]);

  const availableFeatures = useMemo<any[]>(() => {
    const all = [
      { feature: Feature.IDEA_GENERATOR, icon: "💡", title: "Idea Generator", desc: "Build a strategy blueprint.", color: "bg-[#FF4500]", stages: [BusinessStage.IDEA], category: 'Conceptualize' },
      { feature: Feature.CASE_STUDY_HUB, icon: "🎓", title: "Academy", desc: "Industry masterclasses.", color: "bg-amber-500", stages: [BusinessStage.IDEA], category: 'Conceptualize' },
      { feature: Feature.MARKET_RESEARCH, icon: "🔍", title: "Market Research", desc: "Scan trends and hubs.", color: "bg-[#10B981]", stages: [BusinessStage.IDEA, BusinessStage.MVP, BusinessStage.GROWTH], category: 'Research' },
      { feature: Feature.VISUALS, icon: "🎨", title: "Brand Studio", desc: "Visual brand identities.", color: "bg-[#8B5CF6]", stages: [BusinessStage.IDEA, BusinessStage.MVP], category: 'Identity' },
      { feature: Feature.ADVERTISEMENT_GENERATOR, icon: "📢", title: "Ad Studio", desc: "Generate brochures & posters.", color: "bg-[#E11D48]", stages: [BusinessStage.MVP, BusinessStage.GROWTH], category: 'Marketing' },
      { feature: Feature.CO_FOUNDER, icon: "🤝", title: "Co-Founder AI", desc: "Collaborate with an AI partner.", color: "bg-[#6B46C1]", stages: [], category: 'Collaboration' },
      { feature: Feature.PITCH_DECK_ASSISTANT, icon: "📊", title: "Pitch Architect", desc: "Narrative synthesis.", color: "bg-[#4169E1]", stages: [BusinessStage.IDEA, BusinessStage.MVP, BusinessStage.GROWTH], category: 'Strategy' },
      { feature: Feature.MARKETING_GENIUS, icon: "📢", title: "Growth Engine", desc: "First 100 users tactics.", color: "bg-blue-600", stages: [], category: 'Strategy' },
      { feature: Feature.EXECUTIVE_MEMO, icon: "📈", title: "Scale Blueprint", desc: "Fix hiring & chaos.", color: "bg-indigo-600", stages: [BusinessStage.GROWTH, BusinessStage.ESTABLISHED], category: 'Scaling' },
      { feature: Feature.GROWTH_PULSE, icon: "🩺", title: "Growth Pulse", desc: "Diagnose scaling vitals.", color: "bg-emerald-600", stages: [BusinessStage.ESTABLISHED], category: 'Scaling' },
      { feature: Feature.STRATEGIC_GUARDRAIL, icon: "🛡️", title: "Venture Shield", desc: "Defend your venture.", color: "bg-rose-600", stages: [BusinessStage.GROWTH, BusinessStage.ESTABLISHED], category: 'Security' },
      { feature: Feature.INVESTOR_PITCH, icon: "🏛️", title: "Investor Connect", desc: "Capital scouting.", color: "bg-emerald-600", stages: [BusinessStage.IDEA, BusinessStage.MVP, BusinessStage.GROWTH], category: 'Capital' },
      { feature: Feature.INVESTMENT_STRATEGIST, icon: "🏦", title: "Capital Architect", desc: "Strategic asset allocation.", color: "bg-emerald-700", stages: [BusinessStage.IDEA, BusinessStage.MVP, BusinessStage.GROWTH, BusinessStage.ESTABLISHED], category: 'Capital' },
      { 
        feature: Feature.LEGAL_COMPLIANCE, 
        icon: businessStage === BusinessStage.ESTABLISHED ? "🏛️" : "📜", 
        title: businessStage === BusinessStage.ESTABLISHED ? "Governance Suite" : "Legal Guard", 
        desc: businessStage === BusinessStage.ESTABLISHED ? "Institutional compliance." : "Regulatory safe-guards.", 
        color: "bg-[#9400D3]", 
        stages: [BusinessStage.MVP, BusinessStage.ESTABLISHED], 
        category: 'Corporate' 
      },
      { feature: Feature.RESOURCE_HUB, icon: "📚", title: "Resource Portal", desc: "Curated tool directory.", color: "bg-[#F0C419]", stages: [BusinessStage.IDEA, BusinessStage.MVP, BusinessStage.GROWTH, BusinessStage.ESTABLISHED], category: 'Network' },
    ];
    return all.filter(f => f.stages.includes(businessStage as any));
  }, [businessStage]);

  const groupedFeatures = useMemo<Record<string, any[]>>(() => {
    const groups: Record<string, any[]> = {};
    availableFeatures.forEach(f => {
      if (!groups[f.category]) groups[f.category] = [];
      groups[f.category].push(f);
    });
    return groups;
  }, [availableFeatures]);

  const stageLabel = useMemo(() => {
    switch(businessStage) {
      case BusinessStage.IDEA: return 'Dreaming Phase';
      case BusinessStage.MVP: return 'Building Phase';
      case BusinessStage.GROWTH: return 'Scaling Phase';
      case BusinessStage.ESTABLISHED: return 'Managing Phase';
      default: return 'Active Session';
    }
  }, [businessStage]);

  useEffect(() => {
    const currentPath = location.pathname.substring(1);
    const utilityRoutes = ['', Feature.SETTINGS, 'organization-profile-edit', 'landing', Feature.CO_FOUNDER, Feature.EXECUTIVE_MEMO, Feature.STRATEGIC_GUARDRAIL, Feature.GROWTH_PULSE];
    if (currentPath && !utilityRoutes.includes(currentPath)) {
      const isAllowed = availableFeatures.some(f => f.feature === currentPath);
      if (!isAllowed) navigate('/', { replace: true });
    }
  }, [location.pathname, availableFeatures, navigate]);

  return (
    <div className="flex flex-col min-h-screen bg-[#F8FAFC] dark:bg-dark-body-bg-start transition-colors duration-500 font-sans">
      {isHomePage ? (
        <header className={`bg-gradient-to-br ${stageObjective.color} text-white pt-12 pb-32 px-10 rounded-b-[4.5rem] shadow-4xl relative overflow-hidden transition-all duration-1000 ease-in-out`}>
          <div className="absolute top-0 right-0 w-[50rem] h-[50rem] bg-white/10 rounded-full -mr-40 -mt-40 blur-[150px] animate-pulse" />
          <div className="max-w-4xl mx-auto flex flex-col md:flex-row justify-between items-center relative z-10 gap-10">
            <div className="space-y-3 text-center md:text-left">
              <div className="inline-flex items-center px-4 py-1.5 bg-white/15 backdrop-blur-2xl rounded-full border border-white/20 shadow-lg mb-1">
                 <span className="w-1.5 h-1.5 bg-white rounded-full mr-2 animate-pulse"></span>
                 <span className="text-[0.55rem] font-black uppercase tracking-[0.4em]">{stageLabel}</span>
              </div>
              <h1 className="text-5xl md:text-7xl font-black tracking-tighter leading-none">
                {highlightedOrgName}
              </h1>
              <p className="text-lg text-white/80 font-medium opacity-90">
                 Operating in <span className="font-bold">{organizationProfile?.industry || 'Unspecified Sector'}</span>
              </p>
            </div>
            
            <div className="flex items-center">
              <div className="flex bg-white/10 backdrop-blur-3xl rounded-[3rem] p-2 border border-white/20 shadow-2xl space-x-1">
                <Link to="/organization-profile-edit" className="flex items-center space-x-3 px-6 py-4 rounded-[2.2rem] bg-white/10 hover:bg-white/25 transition-all border border-white/10 active:scale-95 group/identity" title="Venture Identity">
                  <UserIcon className="w-5 h-5 text-white" />
                  <span className="text-[0.65rem] font-black uppercase tracking-widest hidden lg:inline">Identity</span>
                </Link>
                <Link to={`/${Feature.SETTINGS}`} className="flex items-center space-x-3 px-6 py-4 rounded-[2.2rem] bg-white/10 hover:bg-white/25 transition-all border border-white/10 active:scale-95 group/btn" title="App Settings">
                  <SettingsIcon className="w-5 h-5 text-white group-hover/btn:rotate-90 transition-all duration-700" />
                  <span className="text-[0.65rem] font-black uppercase tracking-widest hidden lg:inline">Preferences</span>
                </Link>
                <button onClick={onLogout} className="flex items-center space-x-3 px-6 py-4 rounded-[2.2rem] hover:bg-red-500/30 text-white/70 hover:text-white transition-all active:scale-95 group/power" title="Log Out">
                  <PowerIcon className="w-5 h-5" />
                  <span className="text-[0.65rem] font-black uppercase tracking-widest hidden lg:inline">Sign Out</span>
                </button>
              </div>
            </div>
          </div>
        </header>
      ) : (
        <header className="bg-card-bg/90 backdrop-blur-2xl text-text-primary p-4 shadow-sm sticky top-0 z-50 border-b border-gray-100 dark:bg-dark-card-bg/90 dark:text-dark-text-primary dark:border-dark-gray-800">
          <div className="container mx-auto flex justify-between items-center px-4 max-w-4xl">
            <Link to="/" className="text-xl font-black text-primary tracking-tighter flex items-center group">
              <div className="w-1 h-5 bg-primary rounded-full mr-2.5 group-hover:scale-y-125 transition-transform"></div>
              {highlightedOrgName}
            </Link>
            <div className="flex items-center space-x-1.5">
              <Link to="/organization-profile-edit" className="flex items-center px-4 py-2.5 text-gray-400 hover:text-primary transition-all rounded-2xl hover:bg-gray-50 dark:hover:bg-dark-gray-800 group" title="Venture Identity">
                <UserIcon className="w-5 h-5 group-hover:scale-110 transition-transform" />
                <span className="text-[0.6rem] font-black uppercase tracking-widest ml-2 hidden md:inline">Profile</span>
              </Link>
              <Link to={`/${Feature.SETTINGS}`} className="flex items-center px-4 py-2.5 text-gray-400 hover:text-primary transition-all rounded-2xl hover:bg-gray-50 dark:hover:bg-dark-gray-800 group" title="App Settings">
                <SettingsIcon className="w-5 h-5 group-hover:rotate-90 transition-all duration-500" />
                <span className="text-[0.6rem] font-black uppercase tracking-widest ml-2 hidden md:inline">Settings</span>
              </Link>
              <button onClick={onLogout} className="flex items-center px-4 py-2.5 text-gray-400 hover:text-red-500 transition-all rounded-2xl hover:bg-red-50 dark:hover:bg-red-900/10 group" title="Exit Boardroom">
                <PowerIcon className="w-5 h-5" />
                <span className="text-[0.6rem] font-black uppercase tracking-widest ml-2 hidden md:inline">Logout</span>
              </button>
            </div>
          </div>
        </header>
      )}

      <main className={`flex-grow container mx-auto px-6 max-w-4xl ${isHomePage ? '-mt-20 pb-32' : 'py-12'}`}>
        <Routes>
          <Route path="/" element={
            <div className="space-y-16">
              {/* Common Hero Objective Card */}
              <div className="bg-white/95 backdrop-blur-3xl rounded-[2.5rem] p-10 md:p-12 shadow-2xl border border-white/50 relative overflow-hidden dark:bg-dark-card-bg/95 dark:border-dark-gray-800 animate-slideUp">
                {!organizationProfile && (
                  <div className="absolute top-0 left-0 w-full h-1 bg-amber-400 animate-pulse"></div>
                )}
                <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-8">
                  <div className="space-y-4 flex-grow">
                     <span className={`inline-block px-3 py-1 rounded-full text-[0.6rem] font-black uppercase tracking-[0.3em] ${stageObjective.accent} border border-current/10`}>
                       Current Goal: {stageObjective.tag}
                     </span>
                     <h2 className="text-4xl md:text-5xl font-black text-text-primary dark:text-dark-text-primary tracking-tighter leading-tight">
                       {stageObjective.title}
                     </h2>
                     <p className="text-lg text-text-secondary dark:text-dark-text-secondary font-medium leading-relaxed opacity-80 border-l-4 border-gray-100 pl-6 dark:border-dark-gray-700">
                       {stageObjective.hint}
                     </p>
                  </div>
                  <Link to="/organization-profile-edit" className="px-8 py-4 bg-slate-900 text-white rounded-2xl font-black text-sm hover:bg-black shadow-xl transition-all active:scale-95 flex items-center group/btn dark:bg-primary dark:hover:bg-primary-dark whitespace-nowrap">
                    {organizationProfile ? 'Edit Profile' : 'Setup Profile'}
                    <svg className="w-5 h-5 ml-3 group-hover/btn:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}><path d="M14 5l7 7-7 7M3 12h18" strokeLinecap="round" strokeLinejoin="round"/></svg>
                  </Link>
                </div>
              </div>

              {/* Sequential Tool Blocks */}
              <div className="space-y-20">
                {(Object.entries(groupedFeatures) as [string, any[]][]).map(([category, features], catIdx) => (
                  <div key={category} className="space-y-6 animate-slideUp" style={{ animationDelay: `${catIdx * 100}ms` }}>
                    <div className="flex items-center space-x-4 px-2">
                       <div className={`w-1 h-5 rounded-full ${businessStage === BusinessStage.IDEA ? 'bg-amber-400' : 'bg-indigo-400'}`}></div>
                       <h3 className="text-[0.7rem] font-black text-gray-400 uppercase tracking-[0.4em]">{category} Suite</h3>
                       <div className="h-px flex-grow bg-gray-100 dark:bg-dark-gray-800 opacity-50"></div>
                    </div>
                    
                    <div className="space-y-3">
                      {features.map((f) => (
                        <Link 
                          key={f.feature} 
                          to={`/${f.feature}`}
                          className="group flex items-center justify-between p-5 bg-white dark:bg-dark-card-bg rounded-2xl border border-gray-100 dark:border-dark-gray-800 hover:bg-gray-50 transition-all duration-300 shadow-sm hover:shadow-lg active:scale-[0.99] border-l-4 border-l-transparent hover:border-l-primary"
                        >
                          <div className="flex items-center space-x-5">
                            <div className={`w-12 h-12 rounded-xl ${f.color} flex items-center justify-center text-2xl shadow-sm group-hover:scale-110 transition-transform`}>
                              {f.icon}
                            </div>
                            <div className="space-y-0.5">
                              <h4 className="text-lg font-black text-text-primary dark:text-dark-text-primary group-hover:text-primary transition-colors">
                                {f.title}
                              </h4>
                              <p className="text-xs text-text-secondary dark:text-dark-text-secondary font-medium opacity-60">
                                {f.desc}
                              </p>
                            </div>
                          </div>
                          <div className="p-3 rounded-full bg-gray-50 dark:bg-dark-gray-800 text-gray-300 group-hover:text-primary group-hover:bg-primary/5 transition-all">
                            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3.5}><path d="M9 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round"/></svg>
                          </div>
                        </Link>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              {/* Bottom Partner Suggestion */}
              {businessStage !== BusinessStage.IDEA && (
                <div className="p-8 bg-gray-50 dark:bg-dark-gray-800/50 rounded-[2.5rem] text-center border-2 border-dashed border-gray-200 dark:border-dark-gray-800">
                  <h4 className="text-base font-black text-text-primary dark:text-dark-text-primary mb-1">Stuck on a decision?</h4>
                  <p className="text-xs text-text-secondary dark:text-dark-text-secondary font-medium mb-6">Consult your AI Partner to structure your growth blueprint.</p>
                  <Link to={`/${Feature.CO_FOUNDER}`} className="inline-flex items-center px-8 py-3.5 bg-primary text-white font-black text-sm rounded-xl shadow-xl hover:bg-primary-dark transition-all active:scale-95">
                    Launch Co-Founder AI
                  </Link>
                </div>
              )}

              {/* Founder Insight Footer */}
              <div className="pt-24 pb-12 px-6 text-center max-w-2xl mx-auto opacity-80">
                <div className="space-y-8">
                  <p className="text-2xl md:text-3xl font-black italic text-text-primary dark:text-dark-text-primary leading-tight tracking-tight">
                    "{randomQuote.text}"
                  </p>
                  <div className="space-y-2">
                    <div className="h-0.5 w-12 bg-primary mx-auto mb-4 rounded-full opacity-30"></div>
                    <span className="block font-black text-text-primary text-xl tracking-tight leading-none">{randomQuote.author}</span>
                    <span className="block text-gray-400 text-[0.6rem] font-black uppercase tracking-[0.5em]">{randomQuote.source}</span>
                  </div>
                </div>
              </div>
            </div>
          } />
          <Route path={`/${Feature.CO_FOUNDER}`} element={<CoFounderAI advisorVoice={selectedAdvisorVoice} organizationProfile={organizationProfile} />} />
          <Route path={`/${Feature.NEWS}`} element={<NewsFeed organizationProfile={organizationProfile} />} />
          <Route path={`/${Feature.PITCH_DECK_ASSISTANT}`} element={<PitchDeckAssistant organizationProfile={organizationProfile} />} />
          <Route path={`/${Feature.INVESTOR_PITCH}`} element={<InvestorConnect organizationProfile={organizationProfile} />} />
          <Route path={`/${Feature.AI_BUSINESS_ADVISOR}`} element={<AIBusinessAdvisor advisorVoice={selectedAdvisorVoice} organizationProfile={organizationProfile} />} />
          <Route path={`/${Feature.IDEA_GENERATOR}`} element={<IdeaGenerator organizationProfile={organizationProfile} />} />
          <Route path={`/${Feature.MARKET_RESEARCH}`} element={<MarketResearch organizationProfile={organizationProfile} />} />
          <Route path={`/${Feature.BUSINESS_PLAN_MAKER}`} element={<BusinessPlanMaker organizationProfile={organizationProfile} />} />
          <Route path={`/${Feature.VISUALS}`} element={<VisualsStudio organizationProfile={organizationProfile} />} />
          <Route path={`/${Feature.ADVERTISEMENT_GENERATOR}`} element={<AdStudio organizationProfile={organizationProfile} />} />
          <Route path={`/${Feature.INVESTMENT_STRATEGIST}`} element={<InvestmentStrategist organizationProfile={organizationProfile} />} />
          <Route path={`/${Feature.LEGAL_COMPLIANCE}`} element={<LegalComplianceChecklist organizationProfile={organizationProfile} />} />
          <Route path={`/${Feature.RESOURCE_HUB}`} element={<ResourceHub />} />
          <Route path={`/${Feature.CASE_STUDY_HUB}`} element={<LearningHub organizationProfile={organizationProfile} />} />
          <Route path={`/${Feature.MARKETING_GENIUS}`} element={<MarketingGenius organizationProfile={organizationProfile} />} />
          <Route path={`/${Feature.TALENT_SCOUT}`} element={<TalentScout organizationProfile={organizationProfile} />} />
          <Route path={`/${Feature.EXECUTIVE_MEMO}`} element={<ExpansionArchitect organizationProfile={organizationProfile} />} />
          <Route path={`/${Feature.STRATEGIC_GUARDRAIL}`} element={<VentureShield organizationProfile={organizationProfile} />} />
          <Route path={`/${Feature.GROWTH_PULSE}`} element={<GrowthPulse organizationProfile={organizationProfile} />} />
          <Route path={`/${Feature.SETTINGS}`} element={<Settings currentLanguage={currentLanguage} onLanguageChange={onLanguageChange} selectedAdvisorVoice={selectedAdvisorVoice} onAdvisorVoiceChange={onAdvisorVoiceChange} currentTheme={currentTheme} onThemeChange={onThemeChange} />} />
          <Route path="/organization-profile-edit" element={<OrganizationProfilePage initialProfileData={organizationProfile} onSaveProfile={(p) => { onSaveProfile(p); navigate('/'); }} onBack={() => navigate('/')} />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      {/* Persistent Navigation Command Bar */}
      {isHomePage && (
        <div className="fixed bottom-10 left-1/2 -translate-x-1/2 w-full max-w-sm px-6 z-[60]">
          <div className="bg-slate-950/95 backdrop-blur-5xl rounded-3xl p-2 shadow-6xl border border-white/10 flex items-center justify-between dark:bg-black/95">
            <Link to={`/${Feature.CO_FOUNDER}`} className="flex-1 py-3.5 px-6 rounded-2xl text-center text-slate-400 font-black text-[0.7rem] transition-all hover:text-white hover:bg-white/5 uppercase tracking-[0.3em]">Partner</Link>
            <div className="flex-1 py-3.5 px-6 rounded-2xl bg-white text-slate-950 text-center font-black text-[0.7rem] tracking-[0.3em] uppercase shadow-xl cursor-default">
              Command
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// Main App Component managing global state
const App: React.FC = () => {
  const [user, setUser] = useState<string | null>(localStorage.getItem('foundersGuru_user'));
  const [organizationProfile, setOrganizationProfile] = useState<any | null>(
    JSON.parse(localStorage.getItem('foundersGuru_orgProfile') || 'null')
  );
  const [businessStage, setBusinessStage] = useState<string | null>(
    localStorage.getItem('foundersGuru_businessStage')
  );
  const [language, setLanguage] = useState<string>(localStorage.getItem('foundersGuru_language') || 'en');
  const [theme, setTheme] = useState<string>(localStorage.getItem('foundersGuru_theme') || 'system');
  const [advisorVoice, setAdvisorVoice] = useState<string>(localStorage.getItem('foundersGuru_advisorVoice') || 'Rohan');
  const [showLanding, setShowLanding] = useState(!localStorage.getItem('foundersGuru_landingSeen'));

  const handleLogin = (userName: string) => {
    setUser(userName);
    localStorage.setItem('foundersGuru_user', userName);
  };

  const handleLogout = () => {
    // Total System Purge for Founders Guru
    localStorage.clear();
    
    // Reset all internal states to null/initial
    setUser(null);
    setOrganizationProfile(null);
    setBusinessStage(null);
    
    // Trigger immediate return to the absolute start of the flow
    setShowLanding(true);
  };

  const handleSaveProfile = (profile: any) => {
    setOrganizationProfile(profile);
    localStorage.setItem('foundersGuru_orgProfile', JSON.stringify(profile));
  };

  const handleStageSelect = (stage: string | null) => {
    setBusinessStage(stage);
    if (stage) {
      localStorage.setItem('foundersGuru_businessStage', stage);
    } else {
      localStorage.removeItem('foundersGuru_businessStage');
    }
  };

  const handleLanguageChange = (lang: string) => {
    setLanguage(lang);
    localStorage.setItem('foundersGuru_language', lang);
  };

  const handleThemeChange = (newTheme: string) => {
    setTheme(newTheme);
    localStorage.setItem('foundersGuru_theme', newTheme);
  };

  const handleAdvisorVoiceChange = (voice: string) => {
    setAdvisorVoice(voice);
    localStorage.setItem('foundersGuru_advisorVoice', voice);
  };

  const handleLandingEnter = () => {
    setShowLanding(false);
    localStorage.setItem('foundersGuru_landingSeen', 'true');
  };

  // Effect to apply the selected theme to the document
  useEffect(() => {
    const root = window.document.documentElement;
    if (theme === 'dark' || (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

  if (showLanding) {
    return <LandingPage onEnter={handleLandingEnter} />;
  }

  if (!user) {
    return <LoginPage onLoginSuccess={handleLogin} />;
  }

  if (!businessStage) {
    return <BusinessStageSelection onStageSelect={handleStageSelect} onBack={() => handleLogout()} />;
  }

  // Mandatory Initial Profile Setup Step
  if (!organizationProfile) {
    return (
      <OrganizationProfilePage 
        isInitialSetup={true} 
        onSaveProfile={handleSaveProfile} 
        onBack={() => handleStageSelect(null)} 
      />
    );
  }

  return (
    <Router>
      <AppLayout 
        onLogout={handleLogout}
        organizationProfile={organizationProfile}
        businessStage={businessStage}
        onSaveProfile={handleSaveProfile}
        currentLanguage={language}
        onLanguageChange={handleLanguageChange}
        selectedAdvisorVoice={advisorVoice}
        onAdvisorVoiceChange={handleAdvisorVoiceChange}
        currentTheme={theme}
        onThemeChange={handleThemeChange}
      />
    </Router>
  );
};

export default App;
