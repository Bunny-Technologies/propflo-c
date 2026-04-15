'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Eye, EyeOff, Loader2 } from 'lucide-react';

const STATS = [
  'Managing ₹500+ Cr in real estate',
  '85 modules. One platform.',
  'Trusted by builders across India',
];

const GLASS_CARDS = [
  { value: '₹12.4 Cr', label: 'Collected this month', trend: '↑ 18%', trendColor: 'text-emerald-400', delay: '0s', pos: 'top-[18%] left-[10%] -rotate-3' },
  { value: '95.2%', label: 'Occupancy rate', trend: '↑ 2.1%', trendColor: 'text-teal-400', delay: '2s', pos: 'top-[42%] right-[8%] rotate-2' },
  { value: '247', label: 'Units managed', trend: '3 projects', trendColor: 'text-blue-400', delay: '4s', pos: 'bottom-[20%] left-[15%] -rotate-1' },
];

function NeevLogo({ size = 48 }: { size?: number }) {
  const s = size / 48;
  return (
    <div
      className="flex items-center justify-center rounded-xl bg-indigo-600"
      style={{ width: size, height: size, borderRadius: size * 0.25 }}
    >
      <svg width={size * 0.5} height={size * 0.5} viewBox="0 0 32 32" fill="none">
        <rect x="6" y="23" width="20" height="2.5" rx={1 * s} fill="rgba(255,255,255,0.5)" />
        <rect x="8" y="12" width="4" height="11" rx={1 * s} fill="white" />
        <rect x="14" y="8" width="4" height="15" rx={1 * s} fill="white" />
        <rect x="20" y="14" width="4" height="9" rx={1 * s} fill="white" opacity="0.8" />
      </svg>
    </div>
  );
}

export default function LoginPage() {
  const router = useRouter();
  const emailRef = useRef<HTMLInputElement>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [statIndex, setStatIndex] = useState(0);

  useEffect(() => {
    emailRef.current?.focus();
  }, []);

  useEffect(() => {
    const id = setInterval(() => setStatIndex((i) => (i + 1) % STATS.length), 3000);
    return () => clearInterval(id);
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error || 'Invalid email or password'); return; }
      router.push('/dashboard');
      router.refresh();
    } catch {
      setError('An unexpected error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen">
      {/* Left Panel — branded visual */}
      <div className="hidden lg:flex lg:w-[60%] relative bg-gradient-to-br from-slate-900 to-slate-800 overflow-hidden">
        <div className="relative z-10 flex flex-col items-start justify-center px-16 xl:px-24 w-full">
          <h1 className="text-5xl font-bold text-white font-serif tracking-tight">neev</h1>
          <p className="mt-3 text-base text-slate-400">The foundation of your real estate business</p>

          <div className="mt-8 h-8 relative overflow-hidden">
            {STATS.map((stat, i) => (
              <p
                key={stat}
                className="absolute left-0 top-0 text-sm text-slate-300 transition-all duration-500"
                style={{
                  opacity: i === statIndex ? 1 : 0,
                  transform: i === statIndex ? 'translateY(0)' : 'translateY(12px)',
                }}
              >
                {stat}
              </p>
            ))}
          </div>

          <div className="absolute bottom-8 left-16 xl:left-24 flex items-center gap-3 text-xs text-slate-500">
            <span>Bunny Innovations</span>
            <span className="text-slate-600">·</span>
            <span className="text-indigo-400/70">neev.city</span>
          </div>
        </div>

        {/* Floating glass cards */}
        {GLASS_CARDS.map((card) => (
          <div
            key={card.label}
            className={`absolute ${card.pos} pointer-events-none`}
            style={{ animation: `float 6s ease-in-out infinite`, animationDelay: card.delay }}
          >
            <div className="rounded-2xl border border-white/[0.08] bg-white/[0.05] px-6 py-5 backdrop-blur-xl">
              <p className="text-2xl font-bold text-white">{card.value}</p>
              <p className="mt-1 text-xs text-slate-400">{card.label}</p>
              <p className={`mt-1.5 text-[11px] font-medium ${card.trendColor}`}>{card.trend}</p>
            </div>
          </div>
        ))}

        {/* Ambient gradient orbs */}
        <div className="absolute -top-32 -right-32 h-96 w-96 rounded-full bg-indigo-600/10 blur-3xl" />
        <div className="absolute -bottom-48 -left-32 h-96 w-96 rounded-full bg-blue-600/10 blur-3xl" />
      </div>

      {/* Right Panel — login form */}
      <div className="w-full lg:w-[40%] flex items-center justify-center p-6 lg:p-12 bg-white dark:bg-zinc-900">
        {/* Mobile background */}
        <div className="fixed inset-0 lg:hidden bg-gradient-to-br from-slate-900 to-slate-800 -z-10" />

        <div className="w-full max-w-[400px]">
          {/* Mobile card wrapper */}
          <div className="lg:bg-transparent lg:shadow-none lg:rounded-none lg:p-0 bg-white dark:bg-zinc-900 rounded-2xl shadow-2xl p-8 lg:dark:bg-transparent">
            {/* Logo */}
            <div className="flex items-center gap-3 lg:gap-0 lg:flex-col lg:items-start mb-8">
              <NeevLogo size={48} />
              <span className="text-2xl font-bold font-serif text-slate-900 dark:text-white lg:hidden">neev</span>
            </div>

            <h2 className="text-[28px] font-semibold text-slate-900 dark:text-white">Welcome back</h2>
            <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">Sign in to your Neev account</p>

            <form onSubmit={handleLogin} className="mt-8 space-y-5">
              {error && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-800 dark:bg-red-950/50 dark:text-red-300">
                  {error}
                </div>
              )}

              <div>
                <label htmlFor="email" className="block text-[13px] font-medium text-slate-700 dark:text-slate-300">
                  Email address
                </label>
                <input
                  ref={emailRef}
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@company.com"
                  required
                  className="mt-2 block w-full h-12 rounded-xl border border-slate-200 bg-white px-4 text-sm text-slate-900 placeholder:text-slate-400 transition-all focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-zinc-700 dark:bg-zinc-800 dark:text-white dark:placeholder:text-zinc-500"
                />
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <label htmlFor="password" className="block text-[13px] font-medium text-slate-700 dark:text-slate-300">
                    Password
                  </label>
                  <Link href="/forgot-password" className="text-[13px] text-indigo-600 hover:text-indigo-700 dark:text-indigo-400">
                    Forgot password?
                  </Link>
                </div>
                <div className="relative mt-2">
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    required
                    className="block w-full h-12 rounded-xl border border-slate-200 bg-white px-4 pr-11 text-sm text-slate-900 placeholder:text-slate-400 transition-all focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-zinc-700 dark:bg-zinc-800 dark:text-white dark:placeholder:text-zinc-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="flex w-full h-12 items-center justify-center rounded-xl bg-indigo-600 text-[15px] font-medium text-white transition-all hover:bg-indigo-700 active:scale-[0.98] disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Signing in...
                  </>
                ) : (
                  'Sign in'
                )}
              </button>
            </form>

            <div className="my-6 flex items-center gap-3">
              <div className="h-px flex-1 bg-slate-200 dark:bg-zinc-700" />
              <span className="text-xs text-slate-400">or continue with</span>
              <div className="h-px flex-1 bg-slate-200 dark:bg-zinc-700" />
            </div>

            <button
              disabled
              className="flex w-full h-12 items-center justify-center gap-2.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-400 opacity-50 cursor-not-allowed dark:border-zinc-700 dark:bg-zinc-800"
              title="Coming soon"
            >
              <svg className="h-4 w-4" viewBox="0 0 24 24"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4"/><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/></svg>
              Sign in with Google
            </button>

            <p className="mt-6 text-center text-sm text-slate-500 dark:text-slate-400">
              Don&apos;t have an account?{' '}
              <Link href="/register" className="font-medium text-indigo-600 hover:text-indigo-700 dark:text-indigo-400">
                Get started
              </Link>
            </p>
          </div>
        </div>
      </div>

      <style jsx>{`
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-8px); }
        }
      `}</style>
    </div>
  );
}
