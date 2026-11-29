import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff, GraduationCap } from 'lucide-react';
import { BrandMark } from '../../components/BrandMark';
import { usePortal } from '../../context/PortalContext';
import { loginFaculty } from '../../lib/portalApi';
import {
  FRONTEND_WEB_DEV_COURSE_URL,
  facultyPath,
  getSwitchToStudentLogin,
} from '../../lib/portalUrls';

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
      navigate(facultyPath(''));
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
    <div className="flex min-h-screen flex-col lg:flex-row bg-black text-[#F3EFE6]">
      {/* Left Faculty Register Panel — OLED Black + Warm Champagne Ruled Register */}
      <div className="relative flex flex-col justify-between overflow-hidden border-b lg:border-b-0 lg:border-r border-[#EAE2D3]/12 bg-black p-8 lg:w-[46%] lg:p-14 bg-register-lines">
        <div className="pointer-events-none absolute -right-24 top-20 h-80 w-80 rounded-full bg-[#EAE2D3]/[0.06] blur-3xl" />
        <div className="pointer-events-none absolute -left-16 bottom-10 h-72 w-72 rounded-full bg-[#C8B99E]/[0.05] blur-3xl" />

        <div className="relative z-10 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <BrandMark variant="white" size="md" />
            <span className="text-base font-bold tracking-tight text-[#F3EFE6]">
              Bano Qabil
            </span>
          </div>
          {(() => {
            const studentLogin = getSwitchToStudentLogin();
            const linkCls =
              'inline-flex items-center gap-1.5 rounded-full border border-[#EAE2D3]/25 bg-[#EAE2D3]/10 px-3.5 py-1.5 text-xs font-semibold text-[#F3EFE6] hover:border-[#EAE2D3]/45 hover:bg-[#EAE2D3]/20';
            return studentLogin.external ? (
              <a href={studentLogin.href} className={linkCls}>
                <GraduationCap className="h-3.5 w-3.5 text-[#EAE2D3]" />
                Student Portal
              </a>
            ) : (
              <Link to={studentLogin.href} className={linkCls}>
                <GraduationCap className="h-3.5 w-3.5 text-[#EAE2D3]" />
                Student Portal
              </Link>
            );
          })()}
        </div>

        <div className="relative z-10 my-12 max-w-md animate-page-enter">
          <div className="mb-4 flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-[#EAE2D3]" />
            <span className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#EAE2D3]">
              Faculty Register
            </span>
          </div>

          <h1 className="font-display text-4xl font-bold tracking-tight text-[#F3EFE6] sm:text-[42px]">
            Sign the register.
          </h1>
          <p className="mt-4 text-[15px] leading-relaxed text-[#B0AAA0]">
            Every class, every campus, every teaching hour — logged in one place.
          </p>

          <div className="mt-8 border-t border-[#EAE2D3]/12 pt-6 space-y-3 font-mono text-xs">
            <div className="flex items-center gap-4">
              <span className="text-[#EAE2D3] font-semibold">09:00–10:30</span>
              <span className="text-[#F3EFE6]">Web Development · Rm. 204</span>
            </div>
            <div className="flex items-center gap-4 text-[#B0AAA0]">
              <span className="text-[#D4CBB8]">11:00–12:30</span>
              <span>UI/UX Design · Rm. 108</span>
            </div>
            <div className="flex items-center gap-4 text-[#7D786F]">
              <span className="text-[#B0AAA0]">18:00–20:00</span>
              <a
                href={FRONTEND_WEB_DEV_COURSE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#EAE2D3] hover:underline transition-colors"
              >
                Frontend Web Development · Lab 204
              </a>
            </div>
          </div>
        </div>

        <div className="relative z-10 flex items-center gap-2 text-xs text-[#7D786F]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#EAE2D3]/70" />
          <span>© 2026 Bano Qabil. All rights reserved.</span>
        </div>
      </div>

      {/* Right Faculty Sign-In Form */}
      <div className="relative flex flex-1 items-center justify-center p-6 sm:p-14 bg-black">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_20%,rgba(234,226,211,0.055),transparent_62%)]" />
        <div className="relative w-full max-w-[420px] overflow-hidden rounded-3xl border border-[#EAE2D3]/12 bg-[#0B0B0C] shadow-portal animate-page-enter">
          <div className="h-1 w-full bg-gradient-to-r from-transparent via-[#EAE2D3]/70 to-transparent" />
          <div className="p-7 sm:p-9">
            <div className="mb-3 flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-[#EAE2D3]" />
              <span className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#B0AAA0]">
                Faculty Access
              </span>
            </div>

            <h2 className="font-display text-3xl font-bold text-[#F3EFE6]">Sign in</h2>
            <p className="mt-1.5 text-sm text-[#B0AAA0]">
              Access your Bano Qabil faculty portal
            </p>

            {error && (
              <div className="mt-5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs font-medium text-rose-300">
                {error}
              </div>
            )}

            <form onSubmit={handleSignIn} className="mt-7 space-y-5">
              <div>
                <label className="mb-2 block text-xs font-semibold text-[#D4CBB8]">
                  Email
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7D786F]" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@banoqabil.pk"
                    className="w-full rounded-xl border border-[#EAE2D3]/12 bg-[#050505] py-3 pl-10 pr-4 text-sm text-[#F3EFE6] placeholder:text-[#57534D] focus:border-[#EAE2D3]/45 focus:outline-none focus:ring-2 focus:ring-[#EAE2D3]/15"
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-xs font-semibold text-[#D4CBB8]">
                  Password
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7D786F]" />
                  <input
                    type={showPass ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full rounded-xl border border-[#EAE2D3]/12 bg-[#050505] py-3 pl-10 pr-11 text-sm text-[#F3EFE6] placeholder:text-[#57534D] focus:border-[#EAE2D3]/45 focus:outline-none focus:ring-2 focus:ring-[#EAE2D3]/15"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass((s) => !s)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#7D786F] hover:text-[#EAE2D3]"
                  >
                    {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs">
                <label className="flex items-center gap-2 text-[#D4CBB8] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={remember}
                    onChange={(e) => setRemember(e.target.checked)}
                    className="h-4 w-4 rounded border-[#EAE2D3]/25 bg-[#050505] text-[#EAE2D3] focus:ring-[#EAE2D3]/30"
                  />
                  Remember me
                </label>
                <span className="text-[#EAE2D3]">Issued by Academic Office</span>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="btn-platinum w-full rounded-xl py-3.5 text-sm font-bold disabled:opacity-60"
              >
                {loading ? 'Signing in...' : 'Sign In'}
              </button>
            </form>

            {/* Ready-to-use Faculty Credentials Helper */}
            <div className="mt-7 rounded-2xl border border-[#EAE2D3]/15 bg-[#141311] p-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold text-[#EAE2D3]">
                    Instructor Demo Credentials
                  </p>
                  <p className="mt-0.5 font-mono text-[11px] text-[#B0AAA0]">
                    basit.hussain@banoqabil.pk · Faculty@2026
                  </p>
                </div>
                <button
                  type="button"
                  onClick={autofillBasit}
                  className="btn-platinum shrink-0 rounded-lg px-3 py-1.5 text-xs font-semibold"
                >
                  Autofill
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
