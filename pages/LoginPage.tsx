import React, { useState } from 'react';
import { useNotification } from '../components/NotificationSystem';
import Logo from '../components/Logo';

interface LoginPageProps {
  onLoginSuccess: (userName: string) => void;
}

const GoogleLogo: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg className={className} viewBox="0 0 24 24">
    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC04" />
    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
  </svg>
);

const LoginPage: React.FC<LoginPageProps> = ({ onLoginSuccess }) => {
  const [isLoading, setIsLoading] = useState(false);
  const { showNotification } = useNotification();

  const handleGoogleLogin = () => {
    setIsLoading(true);

    // Simulated secure authentication
    setTimeout(() => {
      onLoginSuccess("Founder");
      setIsLoading(false);
      showNotification("Boardroom access granted. Welcome back.", 'success');
    }, 1800);
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-slate-50 dark:bg-[#0F172A] transition-colors duration-500">
      
      {/* Background Atmosphere */}
      <div className="absolute inset-0 pointer-events-none opacity-20 dark:opacity-40">
        <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-primary/10 rounded-full blur-[120px] -mr-40 -mt-40"></div>
        <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-blue-500/10 rounded-full blur-[120px] -ml-40 -mb-40"></div>
      </div>

      <div className="w-full max-w-md space-y-12 animate-fadeIn relative z-10">
        
        {/* Brand Header */}
        <div className="text-center space-y-6">
          <div className="relative inline-block">
             <div className="w-28 h-28 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-[2.5rem] flex items-center justify-center shadow-2xl mx-auto transition-transform duration-500 hover:rotate-3 group">
                <Logo size="lg" className="group-hover:scale-110 transition-transform duration-500" />
                <div className="absolute inset-0 border border-primary/5 rounded-[2.5rem] scale-110"></div>
             </div>
          </div>
          
          <div className="space-y-1">
            <h1 className="text-5xl font-black text-slate-900 dark:text-white tracking-tighter leading-none">
              Founders <span className="text-primary">Guru</span>
            </h1>
            <p className="text-[0.65rem] font-black text-slate-400 uppercase tracking-[0.4em] pl-[0.4em]">The Private Venture Suite</p>
          </div>
        </div>

        {/* Action Card */}
        <div className="bg-white dark:bg-slate-900 p-12 rounded-[3.5rem] border border-slate-100 dark:border-slate-800 shadow-[0_40px_80px_-20px_rgba(0,0,0,0.08)]">
          <div className="space-y-10">
            <div className="text-center space-y-3">
              <h2 className="text-2xl font-black text-slate-800 dark:text-slate-100 tracking-tight">Boardroom Login</h2>
              <p className="text-xs text-slate-400 font-bold uppercase tracking-widest">Authenticate Credentials</p>
            </div>

            <button
              onClick={handleGoogleLogin}
              disabled={isLoading}
              className={`w-full group relative flex items-center justify-center py-5 px-8 rounded-[1.8rem] border-2 transition-all duration-300 active:scale-95 shadow-sm ${
                isLoading 
                ? 'bg-slate-50 border-slate-100 text-slate-400 cursor-not-allowed' 
                : 'bg-white hover:bg-slate-50 border-slate-100 text-slate-900 hover:shadow-xl dark:bg-slate-800 dark:border-slate-700 dark:text-white dark:hover:bg-slate-700'
              }`}
            >
              <div className="flex items-center space-x-4">
                {isLoading ? (
                  <>
                    <div className="animate-spin h-5 w-5 border-3 border-primary border-t-transparent rounded-full" />
                    <span className="font-black text-sm uppercase tracking-widest">Verifying...</span>
                  </>
                ) : (
                  <>
                    <GoogleLogo className="w-6 h-6" />
                    <span className="font-black text-sm uppercase tracking-widest">Enter the Boardroom</span>
                  </>
                )}
              </div>
            </button>
            
            <div className="flex items-center justify-center space-x-3 pt-4 opacity-40">
               <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse shadow-[0_0_5px_rgba(16,185,129,1)]"></div>
               <span className="text-[0.55rem] font-black text-slate-500 uppercase tracking-[0.3em]">Status: Ready</span>
            </div>
          </div>
        </div>

        {/* Minimal Footer */}
        <div className="text-center space-y-4">
          <p className="text-[0.6rem] font-bold text-slate-300 uppercase tracking-[0.4em]">
            Founders Guru India &bull; 2026
          </p>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;