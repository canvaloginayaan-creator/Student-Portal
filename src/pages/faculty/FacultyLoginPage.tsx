import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff, GraduationCap } from 'lucide-react';
import { BrandMark } from '../../components/BrandMark';
import { usePortal } from '../../context/PortalContext';
import { loginFaculty } from '../../lib/portalApi';

export function FacultyLoginPage() {
  const navigate = useNavigate();
  const { setFaculty, showToast } = usePortal();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [remember, setRemember] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!email.trim() || !password) {
      setError('Please enter both your faculty email and password.');
      return;
    }
    setLoading(true);
    try {
      const res = await loginFaculty(email, password);
      if (!res.success || !res.faculty) {
        setError(res.error || 'Invalid faculty email or password.');
        return;
      }
      setFaculty(res.faculty);
      showToast(`Signed in as ${res.faculty.full_name} (${res.faculty.role})`);
      navigate('/faculty');
    } catch {
      setError('Unable to sign in right now. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const autofillBasit = () => {
    setEmail('basit.hussain@banoqabil.pk');
    setPassword('Faculty@2026');
    setError(null);
  };

  return (
    <div className="flex min-h-screen flex-col lg:flex-row bg-[#080B14] text-white">
      {/* Left Faculty Register Panel (matches Screenshot 14 upgraded aesthetic) */}
      <div className="relative flex flex-col justify-between overflow-hidden bg-gradient-to-br from-[#0F1738] via-[#1B2559] to-[#1E3A5F] p-8 lg:w-[46%] lg:p-14 bg-register-lines">
        <div className="pointer-events-none absolute -right-20 top-20 h-80 w-80 rounded-full bg-cyan-400/20 blur-3xl" />
        <div className="pointer-events-none absolute -left-16 bottom-10 h-72 w-72 rounded-full bg-indigo-500/25 blur-3xl" />

        <div className="relative z-10 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <BrandMark variant="white" size="md" />
            <span className="text-base font-bold tracking-tight">Bano Qabil</span>
          </div>
          <Link
            to="/login"
            className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-indigo-100 hover:bg-white/20"
          >
            <GraduationCap className="h-3.5 w-3.5 text-cyan-300" />
            Student Portal
          </Link>
        </div>

        <div className="relative z-10 my-12 max-w-md">
          <div className="mb-4 flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-amber-400" />
            <span className="text-[11px] font-bold uppercase tracking-[0.22em] text-amber-300">
              Faculty Register
            </span>
          </div>

          <h1 className="font-display text-4xl font-bold tracking-tight text-white sm:text-[42px]">
            Sign the register.
          </h1>
          <p className="mt-4 text-[15px] leading-relaxed text-indigo-100/80">
            Every class, every campus, every teaching hour — logged in one place.
          </p>

          <div className="mt-8 border-t border-white/15 pt-6 space-y-3 font-mono text-xs">
            <div className="flex items-center gap-4">
              <span className="text-amber-300 font-semibold">09:00–10:30</span>
              <span className="text-white/90">Web Development · Rm. 204</span>
            </div>
            <div className="flex items-center gap-4 text-white/70">
              <span className="text-cyan-300/80">11:00–12:30</span>
              <span>UI/UX Design · Rm. 108</span>
            </div>
            <div className="flex items-center gap-4 text-white/50">
              <span className="text-indigo-300/70">18:00–20:00</span>
              <span>Frontend Web Development · Lab 204</span>
            </div>
          </div>
        </div>

        <div className="relative z-10 flex items-center gap-2 text-xs text-indigo-200/60">
          <span className="h-1.5 w-1.5 rounded-full bg-amber-400/70" />
          <span>© 2026 Bano Qabil. All rights reserved.</span>
        </div>
      </div>

      {/* Right Faculty Sign-In Form */}
      <div className="flex flex-1 items-center justify-center p-6 sm:p-14 bg-[#0B0F1C]">
        <div className="w-full max-w-[420px]">
          <div className="mb-3 flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-amber-400" />
            <span className="text-[11px] font-bold uppercase tracking-[0.22em] text-slate-400">
              Faculty Access
            </span>
          </div>

          <h2 className="font-display text-3xl font-bold text-white">Sign in</h2>
          <p className="mt-1.5 text-sm text-slate-400">
            Access your Bano Qabil faculty portal
          </p>

          {error && (
            <div className="mt-5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs font-medium text-rose-300">
              {error}
            </div>
          )}

          <form onSubmit={handleSignIn} className="mt-7 space-y-5">
            <div>
              <label className="mb-2 block text-xs font-semibold text-slate-200">
                Email
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@banoqabil.pk"
                  className="w-full rounded-xl border border-white/10 bg-[#111627] py-3 pl-10 pr-4 text-sm text-white placeholder:text-slate-500 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/25"
                />
              </div>
            </div>

            <div>
              <label className="mb-2 block text-xs font-semibold text-slate-200">
                Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                <input
                  type={showPass ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-white/10 bg-[#111627] py-3 pl-10 pr-11 text-sm text-white placeholder:text-slate-500 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/25"
                />
                <button
                  type="button"
                  onClick={() => setShowPass((s) => !s)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300"
                >
                  {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs">
              <label className="flex items-center gap-2 text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={remember}
                  onChange={(e) => setRemember(e.target.checked)}
                  className="h-4 w-4 rounded border-white/20 bg-[#111627] text-indigo-500 focus:ring-indigo-500"
                />
                Remember me
              </label>
              <span className="text-cyan-400">Issued by Academic Office</span>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-gradient-to-r from-indigo-500 via-violet-500 to-cyan-500 py-3.5 text-sm font-bold text-white shadow-lg shadow-indigo-500/25 transition hover:brightness-110 disabled:opacity-60"
            >
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          {/* Ready-to-use Faculty Credentials Helper */}
          <div className="mt-7 rounded-2xl border border-indigo-500/25 bg-[#111627] p-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-indigo-300">
                  Instructor Demo Credentials
                </p>
                <p className="mt-0.5 font-mono text-[11px] text-slate-400">
                  basit.hussain@banoqabil.pk · Faculty@2026
                </p>
              </div>
              <button
                type="button"
                onClick={autofillBasit}
                className="shrink-0 rounded-lg bg-indigo-500/20 px-3 py-1.5 text-xs font-semibold text-indigo-300 ring-1 ring-indigo-500/30 hover:bg-indigo-500/30"
              >
                Autofill
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
