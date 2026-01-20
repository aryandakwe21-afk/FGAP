import React from 'react';

interface LogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  variant?: 'light' | 'dark' | 'color';
}

const Logo: React.FC<LogoProps> = ({ className = '', size = 'md', variant = 'color' }) => {
  const sizes = {
    sm: 'w-8 h-8',
    md: 'w-12 h-12',
    lg: 'w-24 h-24',
    xl: 'w-40 h-40',
  };

  const getBgClass = () => {
    if (variant === 'light') return 'bg-white text-primary';
    if (variant === 'dark') return 'bg-slate-900 text-white';
    return 'bg-gradient-to-br from-primary to-primary-dark text-white';
  };

  return (
    <div className={`flex items-center justify-center rounded-[2.2rem] shadow-2xl transition-all duration-500 ${sizes[size]} ${getBgClass()} ${className}`}>
      {/* Founders Guru Icon - Ultra-Premium Hanging Lightbulb */}
      <svg 
        viewBox="0 0 24 24" 
        fill="none" 
        className="w-[72%] h-[72%] drop-shadow-xl" 
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          {/* Main Bulb Body Gradient */}
          <radialGradient id="bulbGlass" cx="45%" cy="40%" r="60%" fx="45%" fy="40%">
            <stop offset="0%" stopColor="#FFF9C4" />
            <stop offset="60%" stopColor="#FFD600" />
            <stop offset="100%" stopColor="#F57F17" />
          </radialGradient>
          
          {/* Socket Metal Gradient */}
          <linearGradient id="socketMetal" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="currentColor" stopOpacity="0.8" />
            <stop offset="50%" stopColor="currentColor" />
            <stop offset="100%" stopColor="currentColor" stopOpacity="0.8" />
          </linearGradient>

          {/* Filament Glow */}
          <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="0.4" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
        </defs>

        {/* 1. Ambient Outer Aura */}
        <circle cx="12" cy="15.5" r="7" fill="#FFD600" fillOpacity="0.12" />
        
        {/* 2. Hanging Twisted Cord */}
        <path d="M11.5 0V7" stroke="currentColor" strokeWidth="1" strokeLinecap="round" opacity="0.6" />
        <path d="M12.5 0V7" stroke="currentColor" strokeWidth="1" strokeLinecap="round" opacity="0.4" />
        
        {/* 3. The Socket / Base - Improved Threading Detail */}
        <path d="M9.5 7H14.5V9.2C14.5 10.2 13.5 11 12 11C10.5 11 9.5 10.2 9.5 9.2V7Z" fill="url(#socketMetal)" />
        <rect x="9.5" y="7.8" width="5" height="0.6" fill="white" fillOpacity="0.15" />
        <rect x="9.5" y="9" width="5" height="0.6" fill="white" fillOpacity="0.1" />
        
        {/* 4. The Glass Bulb Body */}
        <path 
          d="M12 22C15.8 22 18.5 19.5 18.5 15.5C18.5 12.8 16.8 11.2 15.2 10.2V11H8.8V10.2C7.2 11.2 5.5 12.8 5.5 15.5C5.5 19.5 8.2 22 12 22Z" 
          fill="url(#bulbGlass)" 
          stroke="currentColor" 
          strokeWidth="0.4"
          strokeOpacity="0.2"
        />
        
        {/* 5. Internal Reflection / Glass Thickness */}
        <path 
          d="M17 15.5C17 18.5 15 20.5 12 20.5" 
          stroke="white" 
          strokeWidth="0.8" 
          strokeLinecap="round" 
          strokeOpacity="0.2" 
        />

        {/* 6. Active Glow Filament */}
        <g filter="url(#glow)">
          <path 
            d="M10.5 15L12 13.5L13.5 15L12 16.5L10.5 15Z" 
            stroke="#BF360C" 
            strokeWidth="0.8" 
            strokeLinejoin="round" 
          />
          <path 
            d="M11 15L12 14L13 15L12 16L11 15Z" 
            fill="#FF6D00" 
          />
          <line x1="12" y1="16.5" x2="12" y2="18.5" stroke="#BF360C" strokeWidth="0.6" opacity="0.6" />
        </g>

        {/* 7. Surface Shine / Specular Highlight */}
        <path 
          d="M8.5 14.5C7.8 15.5 7.8 16.5 8 17.5" 
          stroke="white" 
          strokeWidth="1.2" 
          strokeLinecap="round" 
          strokeOpacity="0.5" 
        />
        <circle cx="9.2" cy="13.2" r="0.7" fill="white" fillOpacity="0.4" />
      </svg>
    </div>
  );
};

export default Logo;