import React from 'react';
import { Link } from 'react-router-dom';

interface NavCardProps {
  to: string;
  icon: React.ReactNode;
  title: string;
  description: string;
  ariaLabel: string;
  iconBgColor?: string;
}

const NavCard: React.FC<NavCardProps> = ({ to, icon, title, description, ariaLabel, iconBgColor = 'bg-blue-500' }) => {
  const ensureString = (value: any): string => {
    if (typeof value === 'object' && value !== null) {
      return JSON.stringify(value);
    }
    return String(value || '');
  };

  return (
    <Link
      to={to}
      className="group flex flex-col items-start bg-white p-10 rounded-[3rem] shadow-lg hover:shadow-2xl transition-all duration-500 border border-gray-100 hover:border-primary/20 active:scale-[0.98] dark:bg-dark-card-bg dark:border-dark-gray-800"
      aria-label={ariaLabel}
    >
      <div className={`w-20 h-20 rounded-[2rem] ${iconBgColor} flex items-center justify-center flex-shrink-0 shadow-xl mb-8 group-hover:scale-110 transition-transform duration-500`}>
        {icon}
      </div>
      <div className="flex-grow space-y-3">
        <h3 className="text-2xl font-black text-text-primary leading-tight dark:text-dark-text-primary group-hover:text-primary transition-colors">
          {ensureString(title)}
        </h3>
        <p className="text-gray-500 font-medium text-lg leading-relaxed dark:text-dark-text-secondary opacity-80">
          {ensureString(description)}
        </p>
      </div>
      <div className="mt-8 pt-8 border-t border-gray-50 w-full flex items-center text-[0.65rem] font-black uppercase tracking-[0.3em] text-gray-300 group-hover:text-primary transition-colors">
        Enter Module
        <svg className="w-5 h-5 ml-2 group-hover:translate-x-2 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}><path d="M13 5l7 7-7 7M5 12h14" strokeLinecap="round" strokeLinejoin="round"/></svg>
      </div>
    </Link>
  );
};

export default NavCard;