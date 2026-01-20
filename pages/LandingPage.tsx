import React, { useEffect, useState } from 'react';
import Logo from '../components/Logo';

interface LandingPageProps {
  onEnter: () => void;
}

const LandingPage: React.FC<LandingPageProps> = ({ onEnter }) => {
  const [isReady, setIsReady] = useState(false);
  const [isExiting, setIsExiting] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setIsReady(true), 100);
    return () => clearTimeout(timer);
  }, []);

  const handleInteraction = () => {
    setIsExiting(true);
    setTimeout(onEnter, 600);
  };

  return (
    <div 
      onClick={handleInteraction}
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center bg-gradient-to-br from-primary to-primary-dark cursor-pointer transition-all duration-1000 select-none ${
        isReady ? 'opacity-100' : 'opacity-0'
      } ${isExiting ? 'scale-110 opacity-0 blur-xl' : 'scale-100'}`}
    >
      {/* Decorative Atmosphere */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-20 -right-20 w-96 h-96 bg-white/10 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute -bottom-20 -left-20 w-96 h-96 bg-black/10 rounded-full blur-3xl animate-pulse"></div>
      </div>

      <div className={`relative z-10 flex flex-col items-center text-center max-w-2xl px-8 transition-all duration-1000 delay-300 ${isReady ? 'translate-y-0 opacity-100' : 'translate-y-12 opacity-0'}`}>
        
        {/* The Familiar Icon Logo */}
        <div className="mb-10 group">
          <Logo size="xl" variant="light" className="group-hover:rotate-6 transition-transform duration-500 shadow-2xl" />
        </div>

        {/* Branding */}
        <div className="space-y-6 text-white">
          <h1 className="text-6xl md:text-7xl font-black tracking-tighter leading-none">
            Founders Guru
          </h1>
          <p className="text-xl md:text-2xl font-medium opacity-90 leading-relaxed max-w-md mx-auto">
            Your personal AI Academy for building, scaling, and managing ventures.
          </p>
        </div>

        {/* Call to Action */}
        <div className={`mt-16 transition-all duration-1000 delay-700 ${isReady ? 'opacity-100' : 'opacity-0'}`}>
          <button className="px-12 py-5 bg-white text-primary font-black rounded-2xl shadow-[0_20px_50px_rgba(255,255,255,0.2)] hover:scale-105 active:scale-95 transition-all text-lg uppercase tracking-widest">
            Enter the Hub
          </button>
          <p className="mt-8 text-white/60 text-sm font-bold animate-pulse uppercase tracking-[0.3em]">
            Tap anywhere to begin
          </p>
        </div>
      </div>

      {/* Footer Branding */}
      <div className="absolute bottom-12 text-white/30 text-[0.6rem] font-black uppercase tracking-[0.5em]">
        Founders Guru India • 2026
      </div>
    </div>
  );
};

export default LandingPage;