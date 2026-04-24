'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
  const { login } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    
    try {
      const success = await login(email, password);
      if (success) {
        router.push('/dashboard');
      } else {
        setError('بيانات الدخول غير صحيحة');
      }
    } catch (err) {
      setError('حدث خطأ في الاتصال');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen showroom-bg flex items-center justify-center p-6 relative overflow-hidden">
      {/* Decorative Lights */}
      <div className="absolute top-0 left-0 w-full h-full pointer-events-none">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-primary-500/5 rounded-full blur-[120px]" />
      </div>

      <div className="w-full max-w-md animate-fadeIn relative z-10">
        <div className="bg-grey-100/40 backdrop-blur-3xl p-12 rounded-[3.5rem] border border-white/5 shadow-2xl space-y-10 card-glow">
          <div className="text-center space-y-3">
             <div className="inline-block px-3 py-1 bg-white/5 border border-white/5 rounded-lg text-[10px] font-black text-white/40 uppercase tracking-[0.3em]">
               Restricted Access
             </div>
             <h1 className="text-4xl font-black text-white tracking-tighter uppercase">مدير <span className="text-primary-500 neon-text-glow">المنصة</span></h1>
             <p className="text-white/20 font-bold text-sm">مرحباً بك مجدداً في لوحة تحكم أوتو ماستر</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-white/30 uppercase tracking-widest px-1 mr-auto block text-right">Email Address</label>
                <input 
                  type="email" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-white/5 border border-white/5 p-4 rounded-2xl text-white outline-none focus:border-primary-500/50 focus:bg-white/10 transition-all font-medium"
                  placeholder="admin@automaster.dz"
                  required
                />
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-white/30 uppercase tracking-widest px-1 mr-auto block text-right">Security Password</label>
                <input 
                  type="password" 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-white/5 border border-white/5 p-4 rounded-2xl text-white outline-none focus:border-primary-500/50 focus:bg-white/10 transition-all font-medium"
                  placeholder="••••••••"
                  required
                />
              </div>
            </div>

            {error && <p className="text-danger text-xs font-bold text-center animate-shake">{error}</p>}

            <button 
              type="submit" 
              disabled={isLoading}
              className="btn-primary-neon w-full flex items-center justify-center gap-3"
            >
              {isLoading ? (
                <div className="w-5 h-5 border-2 border-black/20 border-t-black rounded-full animate-spin" />
              ) : (
                <>
                  تسجيل الدخول
                  <span className="text-lg">→</span>
                </>
              )}
            </button>
          </form>

          <p className="text-center text-[10px] font-black text-white/10 uppercase tracking-widest border-t border-white/5 pt-8">
            © {new Date().getFullYear()} AUTOMASTER ALGERIA - INTERNAL PORTAL
          </p>
        </div>
      </div>
    </div>
  );
}
