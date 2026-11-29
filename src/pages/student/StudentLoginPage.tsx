import React, { useState, useRef, useEffect } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import {
  ArrowLeft,
  Eye,
  EyeOff,
  Flame,
  GraduationCap,
  Sparkles,
  Star,
  BookOpen,
  Copy,
  Check,
  ShieldCheck,
  KeyRound,
} from 'lucide-react';
import { BrandMark } from '../../components/BrandMark';
import { usePortal } from '../../context/PortalContext';
import {
  loginStudent,
  registerStudent,
  resetStudentPin,
  verifyStudentId,
} from '../../lib/portalApi';
import {
  FRONTEND_WEB_DEV_COURSE_URL,
  getSwitchToFacultyLogin,
} from '../../lib/portalUrls';

type AuthMode = 'id_step' | 'pin_step' | 'register' | 'issued_credentials' | 'forgot_pin';

export function StudentLoginPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { setStudent, batches, showToast } = usePortal();

  const [mode, setMode] = useState<AuthMode>(
    location.pathname === '/register' ? 'register' : 'id_step'
  );
  const [studentIdInput, setStudentIdInput] = useState('');
  const [verifiedName, setVerifiedName] = useState<string>('');
  const [pinDigits, setPinDigits] = useState<string[]>(['', '', '', '']);
  const [showPin, setShowPin] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Registration state
  const [regForm, setRegForm] = useState({
    full_name: '',
    email: '',
    phone: '',
    gender: 'Male',
    cnic: '',
    address: '',
    area: 'North Karachi',
    education: '',
    batch_id: '',
    custom_pin: '',
  });
  const [issuedCreds, setIssuedCreds] = useState<{
    student_id: string;
    pin: string;
    full_name: string;
  } | null>(null);
  const [copiedField, setCopiedField] = useState<string | null>(null);

  // Forgot PIN state
  const [resetIdentifier, setResetIdentifier] = useState('');
  const [resetNewPin, setResetNewPin] = useState('');

  const pinRefs = [
    useRef<HTMLInputElement>(null),
    useRef<HTMLInputElement>(null),
    useRef<HTMLInputElement>(null),
    useRef<HTMLInputElement>(null),
  ];

  useEffect(() => {
    if (mode === 'pin_step') {
      setTimeout(() => pinRefs[0].current?.focus(), 60);
    }
  }, [mode]);

  const handleContinueId = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const cleaned = studentIdInput.trim();
    if (!cleaned) {
      setError('Please enter your Student ID.');
      return;
    }
    setLoading(true);
    try {
      const res = await verifyStudentId(cleaned);
      if (!res.exists) {
        setError('No student account found with that ID. Create an account below.');
        return;
      }
      setVerifiedName(res.full_name || '');
      setPinDigits(['', '', '', '']);
      setMode('pin_step');
    } catch {
      setError('Unable to verify Student ID right now. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handlePinChange = (index: number, value: string) => {
    setError(null);
    const digitsOnly = value.replace(/\D/g, '');
    if (digitsOnly.length > 1) {
      const arr = digitsOnly.slice(0, 4).split('');
      const next = ['', '', '', ''];
      arr.forEach((d, i) => {
        next[i] = d;
      });
      setPinDigits(next);
      const focusIdx = Math.min(arr.length, 3);
      pinRefs[focusIdx].current?.focus();
      return;
    }

    const next = [...pinDigits];
    next[index] = digitsOnly;
    setPinDigits(next);

    if (digitsOnly && index < 3) {
      pinRefs[index + 1].current?.focus();
    }
  };

  const handlePinKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !pinDigits[index] && index > 0) {
      pinRefs[index - 1].current?.focus();
    }
  };

  const handlePinLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const pin = pinDigits.join('');
    if (pin.length !== 4) {
      setError('Please enter all 4 digits of your PIN.');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await loginStudent(studentIdInput, pin);
      if (!res.success || !res.student) {
        setError(res.error || 'Incorrect PIN. Please try again.');
        return;
      }
      setStudent(res.student);
      showToast(`Welcome back, ${res.student.full_name.split(' ')[0]}!`);
      navigate('/');
    } catch {
      setError('Sign in failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!regForm.full_name.trim() || !regForm.email.trim()) {
      setError('Full Name and Email are required.');
      return;
    }
    if (regForm.custom_pin && !/^\d{4}$/.test(regForm.custom_pin)) {
      setError('Optional custom PIN must be exactly 4 digits (or leave blank to auto-generate).');
      return;
    }
    setLoading(true);
    try {
      const res = await registerStudent({
        ...regForm,
        batch_id: regForm.batch_id || null,
        custom_pin: regForm.custom_pin || null,
      });
      if (!res.success || !res.student_id || !res.pin) {
        setError(res.error || 'Registration failed.');
        return;
      }
      setIssuedCreds({
        student_id: res.student_id,
        pin: res.pin,
        full_name: regForm.full_name.trim(),
      });
      if (res.student) {
        setStudentIdInput(res.student_id);
        setPinDigits(res.pin.split(''));
      }
      setMode('issued_credentials');
      showToast(`Account created! Your Student ID is ${res.student_id}.`);
    } catch {
      setError('Could not complete registration. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleResetPin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!/^\d{4}$/.test(resetNewPin)) {
      setError('New PIN must be exactly 4 digits.');
      return;
    }
    setLoading(true);
    try {
      const res = await resetStudentPin(studentIdInput, resetIdentifier, resetNewPin);
      if (!res.success) {
        setError(res.error || 'Verification failed.');
        return;
      }
      showToast('PIN updated! Please log in with your new 4-digit PIN.');
      setPinDigits(['', '', '', '']);
      setMode('pin_step');
    } catch {
      setError('Could not reset PIN.');
    } finally {
      setLoading(false);
    }
  };

  const copyValue = (key: string, val: string) => {
    navigator.clipboard?.writeText(val);
    setCopiedField(key);
    setTimeout(() => setCopiedField(null), 1800);
  };

  const fillDemoStudent = () => {
    setStudentIdInput('504096');
    setVerifiedName('Syed Muhammad Aayan');
    setPinDigits(['1', '2', '3', '4']);
    setMode('pin_step');
  };

  const activeBatches = batches.filter((b) => b.is_active);

  const inputBase =
    'w-full rounded-xl border border-portal-border bg-portal-bg/70 dark:bg-[#050505] text-portal-text placeholder:text-portal-faint focus:border-portal-borderStrong focus:outline-none focus:ring-2 focus:ring-[#EAE2D3]/15';

  return (
    <div className="flex min-h-screen flex-col lg:flex-row bg-portal-bg">
      {/* Left OLED Black + Champagne Silk Showcase Panel */}
      <div className="relative flex flex-col justify-between overflow-hidden border-b lg:border-b-0 lg:border-r border-[#EAE2D3]/12 bg-black p-8 text-[#F3EFE6] lg:w-[46%] lg:p-14 bg-carbon-grid">
        {/* Soft Warm Champagne ambient glows (zero harsh blue glare) */}
        <div className="pointer-events-none absolute -left-24 -top-24 h-80 w-80 rounded-full bg-[#EAE2D3]/[0.07] blur-3xl" />
        <div className="pointer-events-none absolute bottom-6 right-6 h-72 w-72 rounded-full bg-[#C8B99E]/[0.06] blur-3xl" />
        <GraduationCap className="pointer-events-none absolute left-10 top-16 h-16 w-16 -rotate-12 text-[#EAE2D3]/[0.04]" />
        <Star className="pointer-events-none absolute right-16 top-28 h-10 w-10 rotate-12 text-[#EAE2D3]/[0.07]" />
        <Sparkles className="pointer-events-none absolute right-24 bottom-44 h-8 w-8 text-[#EAE2D3]/[0.08]" />
        <BookOpen className="pointer-events-none absolute left-8 bottom-24 h-14 w-14 -rotate-6 text-[#EAE2D3]/[0.04]" />

        <div className="relative z-10 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <BrandMark variant="white" size="md" />
            <div>
              <span className="text-base font-bold tracking-tight text-[#F3EFE6]">
                Bano Qabil
              </span>
              <span className="block text-[10px] uppercase tracking-[0.22em] text-[#B0AAA0]">
                Academic Cloud
              </span>
            </div>
          </div>

          {(() => {
            const facultyLogin = getSwitchToFacultyLogin();
            const linkCls =
              'inline-flex items-center gap-1.5 rounded-full border border-[#EAE2D3]/25 bg-[#EAE2D3]/10 px-3.5 py-1.5 text-xs font-semibold text-[#F3EFE6] backdrop-blur-sm hover:border-[#EAE2D3]/45 hover:bg-[#EAE2D3]/20';
            return facultyLogin.external ? (
              <a href={facultyLogin.href} className={linkCls}>
                <ShieldCheck className="h-3.5 w-3.5 text-[#EAE2D3]" />
                Faculty Portal
              </a>
            ) : (
              <Link to={facultyLogin.href} className={linkCls}>
                <ShieldCheck className="h-3.5 w-3.5 text-[#EAE2D3]" />
                Faculty Portal
              </Link>
            );
          })()}
        </div>

        <div className="relative z-10 my-12 max-w-md">
          <div className="mb-4 flex items-center gap-3">
            <span className="h-1.5 w-1.5 rounded-full bg-[#EAE2D3]" />
            <span className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#EAE2D3]">
              Student Access
            </span>
            <span className="h-px flex-1 bg-[#EAE2D3]/15" />
          </div>

          <h1 className="font-display text-3xl font-bold leading-tight tracking-tight text-[#F3EFE6] sm:text-[40px]">
            Pick up where you left off.
          </h1>
          <p className="mt-4 text-[15px] leading-relaxed text-[#B0AAA0]">
            Your courses, your classroom, your progress — all waiting on the other side.
          </p>

          {/* Course Preview Two-Tone Obsidian + Champagne Card */}
          <a
            href={FRONTEND_WEB_DEV_COURSE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="group mt-8 flex items-center justify-between gap-4 rounded-2xl border border-[#EAE2D3]/15 bg-[#0B0B0C]/95 p-4 shadow-2xl backdrop-blur-md transition-all hover:border-[#EAE2D3]/40 hover:bg-[#121214]"
          >
            <div className="flex items-center gap-3.5">
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#EAE2D3] text-[#0B0A09] shadow-sm transition-transform duration-200 group-hover:scale-105">
                <GraduationCap className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-bold text-[#F3EFE6] group-hover:underline underline-offset-4">
                  Frontend Web Development
                </p>
                <p className="text-xs text-[#B0AAA0]">
                  BanoQabil 5.0 · Class Enrolled
                </p>
              </div>
            </div>
            <span className="inline-flex items-center gap-1 rounded-full bg-[#EAE2D3]/12 px-3 py-1 text-[11px] font-semibold text-[#EAE2D3] ring-1 ring-[#EAE2D3]/25">
              <Flame className="h-3.5 w-3.5" /> 4 day streak
            </span>
          </a>
        </div>

        <div className="relative z-10 flex items-center justify-between text-xs text-[#7D786F]">
          <span>© 2026 Bano Qabil. All rights reserved.</span>
          <span>Karachi Campuses</span>
        </div>
      </div>

      {/* Right Interactive Auth Panel */}
      <div className="relative flex flex-1 items-center justify-center p-6 sm:p-12 bg-portal-bg">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_20%,rgba(234,226,211,0.055),transparent_62%)]" />
        <div className="relative w-full max-w-[430px]">
          <div className="overflow-hidden rounded-3xl border border-portal-border bg-portal-card shadow-portal">
            {/* Subtle Champagne Silk Top Accent Line */}
            <div className="h-1 w-full bg-gradient-to-r from-transparent via-[#EAE2D3]/70 to-transparent" />
            <div className="p-7 sm:p-9">
            <div key={mode} className="animate-step-enter">
              {/* STEP 1: STUDENT ID */}
              {mode === 'id_step' && (
                <>
                  <div className="mb-6 flex flex-col items-center text-center">
                    <BrandMark size="lg" />
                    <h2 className="mt-5 font-display text-2xl font-bold text-portal-text">
                      Welcome back!
                    </h2>
                    <p className="mt-1 text-sm text-portal-muted">
                      Let&apos;s get you learning again.
                    </p>
                  </div>

                  {error && (
                    <div className="mb-4 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs font-medium text-rose-500 dark:text-rose-300">
                      {error}
                    </div>
                  )}

                  <form onSubmit={handleContinueId} className="space-y-4">
                    <div>
                      <label className="mb-1.5 block text-xs font-semibold text-portal-muted">
                        Student ID
                      </label>
                      <input
                        type="text"
                        value={studentIdInput}
                        onChange={(e) => {
                          setError(null);
                          setStudentIdInput(e.target.value);
                        }}
                        placeholder="Enter your student ID (e.g. 504096)"
                        className={`${inputBase} px-4 py-3 font-mono text-sm placeholder:font-sans`}
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={loading}
                      className="btn-platinum w-full rounded-xl py-3 text-sm disabled:opacity-60"
                    >
                      {loading ? 'Checking ID...' : 'Continue'}
                    </button>
                  </form>

                  <div className="mt-5 text-center text-xs text-portal-muted">
                    New here?{' '}
                    <button
                      type="button"
                      onClick={() => {
                        setError(null);
                        setMode('register');
                      }}
                      className="font-semibold text-portal-text underline underline-offset-4 hover:opacity-80"
                    >
                      Create account
                    </button>
                  </div>

                  <div className="mt-6 border-t border-portal-border pt-4">
                    <button
                      type="button"
                      onClick={fillDemoStudent}
                      className="flex w-full items-center justify-between rounded-xl border border-portal-border bg-portal-elevated/60 px-3.5 py-2.5 text-left text-xs hover:border-portal-borderStrong hover:bg-portal-elevated"
                    >
                      <div>
                        <span className="font-semibold text-portal-text">
                          Quick Demo Student Login
                        </span>
                        <span className="block font-mono text-[11px] text-portal-muted">
                          ID: 504096 · PIN: 1234 (Syed Muhammad Aayan)
                        </span>
                      </div>
                      <span className="btn-platinum rounded-lg px-2.5 py-1 text-[11px]">
                        Autofill
                      </span>
                    </button>
                  </div>
                </>
              )}

              {/* STEP 2: 4-DIGIT PIN */}
              {mode === 'pin_step' && (
                <>
                  <div className="mb-5 flex justify-center">
                    <BrandMark size="lg" />
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setError(null);
                      setMode('id_step');
                    }}
                    className="mb-4 inline-flex items-center gap-1.5 text-xs font-medium text-portal-muted hover:text-portal-text"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" />
                    <span className="font-mono font-semibold text-portal-text">
                      {studentIdInput}
                    </span>
                    <span>· change</span>
                  </button>

                  <h2 className="font-display text-2xl font-bold text-portal-text">
                    Enter your PIN
                  </h2>
                  <p className="mt-1 text-sm text-portal-muted">
                    {verifiedName ? `Hi ${verifiedName.split(' ')[0]} — ` : ''}Just 4 digits to go 🔒
                  </p>

                  {error && (
                    <div className="mt-4 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs font-medium text-rose-500 dark:text-rose-300">
                      {error}
                    </div>
                  )}

                  <form onSubmit={handlePinLogin} className="mt-6 space-y-5">
                    <div className="flex items-center justify-between gap-2.5">
                      <div className="flex flex-1 gap-2.5">
                        {pinDigits.map((digit, idx) => (
                          <input
                            key={idx}
                            ref={pinRefs[idx]}
                            type={showPin ? 'text' : 'password'}
                            inputMode="numeric"
                            maxLength={4}
                            value={digit}
                            onChange={(e) => handlePinChange(idx, e.target.value)}
                            onKeyDown={(e) => handlePinKeyDown(idx, e)}
                            className="h-14 w-full rounded-xl border border-portal-borderStrong bg-portal-bg/70 dark:bg-[#050505] text-center font-mono text-xl font-bold text-portal-text focus:border-portal-secondary focus:scale-[1.03] focus:outline-none focus:ring-2 focus:ring-[#EAE2D3]/20"
                          />
                        ))}
                      </div>

                      <button
                        type="button"
                        onClick={() => setShowPin((s) => !s)}
                        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-portal-border bg-portal-elevated text-portal-muted hover:border-portal-borderStrong hover:text-portal-text"
                        title={showPin ? 'Hide PIN' : 'Show PIN'}
                      >
                        {showPin ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>

                    <button
                      type="submit"
                      disabled={loading}
                      className="btn-platinum w-full rounded-xl py-3 text-sm disabled:opacity-60"
                    >
                      {loading ? 'Signing in...' : 'Log in'}
                    </button>
                  </form>

                  <div className="mt-4 text-center">
                    <button
                      type="button"
                      onClick={() => {
                        setError(null);
                        setMode('forgot_pin');
                      }}
                      className="text-xs font-medium text-portal-muted underline underline-offset-4 hover:text-portal-text"
                    >
                      Forgot PIN?
                    </button>
                  </div>
                </>
              )}

              {/* FORGOT PIN */}
              {mode === 'forgot_pin' && (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      setError(null);
                      setMode('pin_step');
                    }}
                    className="mb-4 inline-flex items-center gap-1.5 text-xs font-medium text-portal-muted hover:text-portal-text"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" /> Back to PIN login
                  </button>
                  <h2 className="font-display text-xl font-bold text-portal-text">
                    Reset 4-digit PIN
                  </h2>
                  <p className="mt-1 text-xs text-portal-muted">
                    Verify your registered Email or CNIC for Student ID{' '}
                    <span className="font-mono font-semibold text-portal-text">
                      {studentIdInput}
                    </span>
                    .
                  </p>

                  {error && (
                    <div className="mt-3 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2 text-xs text-rose-400">
                      {error}
                    </div>
                  )}

                  <form onSubmit={handleResetPin} className="mt-4 space-y-3.5">
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-portal-muted">
                        Registered Email or CNIC
                      </label>
                      <input
                        type="text"
                        required
                        value={resetIdentifier}
                        onChange={(e) => setResetIdentifier(e.target.value)}
                        placeholder="e.g. canvalogin.ayaan@gmail.com"
                        className={`${inputBase} px-3.5 py-2.5 text-sm`}
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-portal-muted">
                        New 4-Digit PIN
                      </label>
                      <input
                        type="text"
                        inputMode="numeric"
                        maxLength={4}
                        required
                        value={resetNewPin}
                        onChange={(e) => setResetNewPin(e.target.value.replace(/\D/g, ''))}
                        placeholder="e.g. 4321"
                        className={`${inputBase} px-3.5 py-2.5 font-mono text-sm`}
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={loading}
                      className="btn-platinum w-full rounded-xl py-2.5 text-sm"
                    >
                      {loading ? 'Updating PIN...' : 'Update PIN'}
                    </button>
                  </form>
                </>
              )}

              {/* REGISTER NEW STUDENT */}
              {mode === 'register' && (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      setError(null);
                      setMode('id_step');
                    }}
                    className="mb-3 inline-flex items-center gap-1.5 text-xs font-medium text-portal-muted hover:text-portal-text"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" /> Back to login
                  </button>
                  <h2 className="font-display text-2xl font-bold text-portal-text">
                    Student Registration
                  </h2>
                  <p className="mt-1 text-xs text-portal-muted">
                    Register to receive your official 6-digit Student ID &amp; 4-digit PIN.
                  </p>

                  {error && (
                    <div className="mt-3 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2 text-xs text-rose-400">
                      {error}
                    </div>
                  )}

                  <form
                    onSubmit={handleRegister}
                    className="mt-4 space-y-3 max-h-[62vh] overflow-y-auto pr-1"
                  >
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-portal-muted">
                        Full Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={regForm.full_name}
                        onChange={(e) =>
                          setRegForm({ ...regForm, full_name: e.target.value })
                        }
                        placeholder="e.g. Muhammad Bilal Khan"
                        className={`${inputBase} px-3.5 py-2.5 text-sm`}
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-portal-muted">
                          Email *
                        </label>
                        <input
                          type="email"
                          required
                          value={regForm.email}
                          onChange={(e) => setRegForm({ ...regForm, email: e.target.value })}
                          placeholder="you@gmail.com"
                          className={`${inputBase} px-3 py-2 text-sm`}
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-portal-muted">
                          Phone
                        </label>
                        <input
                          type="text"
                          value={regForm.phone}
                          onChange={(e) => setRegForm({ ...regForm, phone: e.target.value })}
                          placeholder="+923001234567"
                          className={`${inputBase} px-3 py-2 text-sm`}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-portal-muted">
                          CNIC
                        </label>
                        <input
                          type="text"
                          value={regForm.cnic}
                          onChange={(e) => setRegForm({ ...regForm, cnic: e.target.value })}
                          placeholder="42101-1234567-1"
                          className={`${inputBase} px-3 py-2 font-mono text-xs`}
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-portal-muted">
                          Gender
                        </label>
                        <select
                          value={regForm.gender}
                          onChange={(e) =>
                            setRegForm({ ...regForm, gender: e.target.value })
                          }
                          className={`${inputBase} px-3 py-2 text-sm`}
                        >
                          <option value="Male">Male</option>
                          <option value="Female">Female</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-semibold text-portal-muted">
                        Select Course &amp; Batch
                      </label>
                      <select
                        value={regForm.batch_id}
                        onChange={(e) =>
                          setRegForm({ ...regForm, batch_id: e.target.value })
                        }
                        className={`${inputBase} px-3 py-2 text-xs`}
                      >
                        {activeBatches.map((b) => (
                          <option key={b.id} value={b.id}>
                            {b.course_title} — {b.batch_name} ({b.campus})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-portal-muted">
                          Area / City
                        </label>
                        <input
                          type="text"
                          value={regForm.area}
                          onChange={(e) => setRegForm({ ...regForm, area: e.target.value })}
                          placeholder="North Karachi"
                          className={`${inputBase} px-3 py-2 text-xs`}
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-portal-muted">
                          4-Digit PIN (Optional)
                        </label>
                        <input
                          type="text"
                          inputMode="numeric"
                          maxLength={4}
                          value={regForm.custom_pin}
                          onChange={(e) =>
                            setRegForm({
                              ...regForm,
                              custom_pin: e.target.value.replace(/\D/g, ''),
                            })
                          }
                          placeholder="Auto-generate"
                          className={`${inputBase} px-3 py-2 font-mono text-xs`}
                        />
                      </div>
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-semibold text-portal-muted">
                        Address &amp; Education
                      </label>
                      <input
                        type="text"
                        value={regForm.education}
                        onChange={(e) =>
                          setRegForm({ ...regForm, education: e.target.value })
                        }
                        placeholder="e.g. Intermediate · Adamjee Science College · 2026"
                        className={`${inputBase} px-3 py-2 text-xs`}
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={loading}
                      className="btn-platinum mt-2 w-full rounded-xl py-3 text-sm disabled:opacity-60"
                    >
                      {loading
                        ? 'Generating Student ID & PIN...'
                        : 'Register & Get Student ID + PIN'}
                    </button>
                  </form>
                </>
              )}

              {/* ISSUED STUDENT ID & PIN CREDENTIALS SCREEN */}
              {mode === 'issued_credentials' && issuedCreds && (
                <div className="text-center">
                  <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-500 ring-1 ring-emerald-500/30">
                    <KeyRound className="h-6 w-6" />
                  </div>
                  <h2 className="font-display text-2xl font-bold text-portal-text">
                    Registration Complete!
                  </h2>
                  <p className="mt-1 text-xs text-portal-muted">
                    Save your Student ID and 4-digit PIN below to sign in anytime.
                  </p>

                  <div className="mt-5 space-y-3 rounded-2xl border border-portal-border bg-portal-elevated/60 p-4 text-left">
                    <div className="flex items-center justify-between rounded-xl bg-portal-card px-3.5 py-2.5 border border-portal-border">
                      <div>
                        <span className="block text-[10px] font-bold uppercase tracking-wider text-portal-faint">
                          Student ID
                        </span>
                        <span className="font-mono text-lg font-bold text-portal-text">
                          {issuedCreds.student_id}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => copyValue('id', issuedCreds.student_id)}
                        className="inline-flex items-center gap-1 rounded-lg border border-portal-border px-2.5 py-1 text-xs font-semibold text-portal-muted hover:text-portal-text"
                      >
                        {copiedField === 'id' ? (
                          <>
                            <Check className="h-3.5 w-3.5 text-emerald-500" /> Copied
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" /> Copy
                          </>
                        )}
                      </button>
                    </div>

                    <div className="flex items-center justify-between rounded-xl bg-portal-card px-3.5 py-2.5 border border-portal-border">
                      <div>
                        <span className="block text-[10px] font-bold uppercase tracking-wider text-portal-faint">
                          4-Digit Login PIN
                        </span>
                        <span className="font-mono text-lg font-bold text-emerald-500 dark:text-emerald-400 tracking-widest">
                          {issuedCreds.pin}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => copyValue('pin', issuedCreds.pin)}
                        className="inline-flex items-center gap-1 rounded-lg border border-portal-border px-2.5 py-1 text-xs font-semibold text-portal-muted hover:text-portal-text"
                      >
                        {copiedField === 'pin' ? (
                          <>
                            <Check className="h-3.5 w-3.5 text-emerald-500" /> Copied
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" /> Copy
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setVerifiedName(issuedCreds.full_name);
                      setMode('pin_step');
                    }}
                    className="btn-platinum mt-5 w-full rounded-xl py-3 text-sm"
                  >
                    Continue to PIN Sign In →
                  </button>
                </div>
              )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
