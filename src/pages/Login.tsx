import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Lock, Mail, ArrowRight } from 'lucide-react';

const Login: React.FC = () => {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) return;

    setLoading(true);
    const success = await login(email, password);
    setLoading(false);

    if (success) {
      navigate('/dashboard');
    }
  };

  const fillCredentials = (demoEmail: string) => {
    setEmail(demoEmail);
    setPassword('password123');
  };

  return (
    <div className="min-h-screen flex bg-white dark:bg-slate-950 font-sans transition-colors duration-300">
      
      {/* 1. Left Side: Brand Panel (Modern Split-screen) */}
      <div className="hidden lg:flex lg:w-1/2 bg-[#452162] relative flex-col justify-between p-16 overflow-hidden select-none">
        {/* Subtle decorative glowing lights */}
        <div className="absolute top-[-30%] left-[-20%] w-[80%] h-[80%] bg-purple-500/10 rounded-full blur-[140px]"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-brand-400/10 rounded-full blur-[120px]"></div>
        
        {/* Spacer */}
        <div></div>

        {/* Big Logo Only */}
        <div className="flex justify-center items-center z-10 my-auto">
          <img src="/TE-logo.webp" alt="Team Excellent Logo" className="h-56 object-contain brightness-0 invert" />
        </div>

        {/* Footer info */}
        <div className="z-10 text-xs text-purple-300 font-mono tracking-wide flex justify-between items-center w-full">
          <span>© 2026 Team Excellent. All rights reserved.</span>
          <span>
            Developed by <a href="https://www.webfloratechnologies.com/" target="_blank" rel="noopener noreferrer" className="text-white hover:underline font-semibold">Webflora Technologies</a>
          </span>
        </div>
      </div>

      {/* 2. Right Side: Login Panel */}
      <div className="w-full lg:w-1/2 flex flex-col justify-center items-center p-8 sm:p-16 relative min-h-screen">
        {/* Mobile-only branding header */}
        <div className="absolute top-6 left-6 flex items-center gap-2 lg:hidden">
          <img src="/TE-logo.webp" alt="Team Excellent Logo" className="h-8 object-contain" />
          <span className="font-extrabold tracking-tight text-slate-800 dark:text-white">Excellent ERP</span>
        </div>

        <div className="w-full max-w-[420px] space-y-10 mt-12 lg:mt-0">
          {/* Section Header */}
          <div className="space-y-2">
            <h3 className="text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white">Sign In</h3>
            <p className="text-slate-450 text-sm font-medium">Please enter your credentials to access the staff portal.</p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-450 dark:text-slate-400 uppercase tracking-widest">Work Email Address</label>
              <div className="relative">
                <Mail className="absolute left-4 top-3.5 text-slate-400 dark:text-slate-500" size={18} />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  placeholder="name@institute.com"
                  className="input-field"
                  style={{ paddingLeft: '3rem' }}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between items-center">
                <label className="text-xs font-bold text-slate-450 dark:text-slate-400 uppercase tracking-widest">Password</label>
              </div>
              <div className="relative">
                <Lock className="absolute left-4 top-3.5 text-slate-400 dark:text-slate-500" size={18} />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  placeholder="••••••••"
                  className="input-field"
                  style={{ paddingLeft: '3rem' }}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full btn-primary py-3.5 rounded-2xl font-bold flex items-center justify-center gap-2 text-base shadow-xl shadow-brand-600/20 hover:shadow-brand-600/35 transition-all duration-200"
            >
              {loading ? 'Verifying Account...' : 'Continue to Dashboard'}
              {!loading && <ArrowRight size={18} />}
            </button>
          </form>

          {/* Divider */}
          <div className="relative flex py-2 items-center">
            <div className="flex-grow border-t border-slate-150 dark:border-slate-800"></div>
            <span className="flex-shrink mx-4 text-xs font-bold text-slate-450 font-mono uppercase tracking-widest">Demo Portal</span>
            <div className="flex-grow border-t border-slate-150 dark:border-slate-800"></div>
          </div>

          {/* Demo account trigger button */}
          <button
            onClick={() => fillCredentials('superadmin@coaching.com')}
            className="w-full p-4 border border-slate-200 dark:border-slate-800 hover:border-brand-500 hover:bg-brand-50/20 dark:hover:bg-slate-900 rounded-2xl transition-all duration-200 text-left flex items-center justify-between group cursor-pointer"
          >
            <div>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Super Admin Credentials</p>
              <p className="text-sm font-extrabold text-slate-800 dark:text-slate-200 group-hover:text-brand-600 dark:group-hover:text-brand-400 mt-1">superadmin@coaching.com</p>
            </div>
            <ArrowRight size={16} className="text-slate-400 group-hover:text-brand-600 transition-all group-hover:translate-x-1" />
          </button>

          {/* Webflora Attribution Tag for mobile/general layout */}
          <div className="text-center text-xs text-slate-400 dark:text-slate-500 pt-2">
            Developed by <a href="https://www.webfloratechnologies.com/" target="_blank" rel="noopener noreferrer" className="text-brand-600 dark:text-brand-400 hover:underline font-semibold">Webflora Technologies</a>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
