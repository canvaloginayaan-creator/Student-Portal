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
        // Pre-fill login inputs too so user can test logging in or jump straight in
        setStudentIdInput(res.student_id);
        setPinDigits(res.pin.split(''));
      }
      setMode('issued_credentials');
      showToast(`Student ID ${res.student_id} generated in Supabase!`);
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

  return (
    <div className="flex min-h-screen flex-col lg:flex-row bg-slate-50 dark:bg-[#080B14]">
      {/* Left Aesthetic Hero Panel */}
      <div className="relative flex flex-col justify-between overflow-hidden bg-gradient-to-br from-[#0B1026] via-[#131B42] to-[#1E1B4B] p-8 text-white lg:w-[46%] lg:p-14 bg-register-lines">
        {/* Decorative floating ambient glows & vector icons */}
        <div className="pointer-events-none absolute -left-20 -top-20 h-72 w-72 rounded-full bg-indigo-500/20 blur-3xl" />
        <div className="pointer-events-none absolute bottom-10 right-10 h-64 w-64 rounded-full bg-cyan-400/15 blur-3xl" />
        <GraduationCap className="pointer-events-none absolute left-10 top-16 h-16 w-16 -rotate-12 text-white/[0.06]" />
        <Star className="pointer-events-none absolute right-16 top-28 h-10 w-10 rotate-12 text-indigo-300/[0.12]" />
        <Sparkles className="pointer-events-none absolute right-24 bottom-44 h-8 w-8 text-cyan-300/[0.15]" />
        <BookOpen className="pointer-events-none absolute left-8 bottom-24 h-14 w-14 -rotate-6 text-white/[0.05]" />

        <div className="relative z-10 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <BrandMark variant="white" size="md" />
            <div>
              <span className="text-base font-bold tracking-tight">Bano Qabil</span>
              <span className="block text-[10px] uppercase tracking-[0.22em] text-indigo-300">
                Academic Cloud
              </span>
            </div>
          </div>

          <Link
            to="/faculty/login"
            className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-indigo-100 backdrop-blur-sm transition hover:bg-white/20"
          >
            <ShieldCheck className="h-3.5 w-3.5 text-cyan-300" />
            Faculty Portal
          </Link>
        </div>

        <div className="relative z-10 my-12 max-w-md">
          <div className="mb-4 flex items-center gap-3">
            <span className="text-[11px] font-bold uppercase tracking-[0.22em] text-amber-300/90">
              Student Access
            </span>
            <span className="h-px flex-1 bg-white/15" />
          </div>

          <h1 className="font-display text-3xl font-bold leading-tight tracking-tight text-white sm:text-[40px]">
            Pick up where you left off.
          </h1>
          <p className="mt-4 text-[15px] leading-relaxed text-indigo-100/80">
            Your courses, your classroom, your progress — all waiting on the other side.
          </p>

          {/* Course Preview Glass Card */}
          <div className="mt-8 flex items-center justify-between gap-4 rounded-2xl border border-white/15 bg-white/[0.07] p-4 backdrop-blur-md">
            <div className="flex items-center gap-3.5">
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-indigo-500/25 ring-2 ring-amber-400/60">
                <GraduationCap className="h-5 w-5 text-indigo-200" />
              </div>
              <div>
                <p className="text-sm font-bold text-white">Frontend Web Development</p>
                <p className="text-xs text-indigo-200/75">
                  BanoQabil 5.0 · Class Enrolled
                </p>
              </div>
            </div>
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-400/15 px-3 py-1 text-[11px] font-semibold text-amber-300 ring-1 ring-amber-400/30">
              <Flame className="h-3.5 w-3.5" /> 4 day streak
            </span>
          </div>
        </div>

        <div className="relative z-10 flex items-center justify-between text-xs text-indigo-200/60">
          <span>© 2026 Bano Qabil · Powered by Supabase</span>
          <span>Karachi Campuses</span>
        </div>
      </div>

      {/* Right Interactive Auth Panel */}
      <div className="flex flex-1 items-center justify-center p-6 sm:p-12 bg-slate-50 dark:bg-[#0B0F1C]">
        <div className="w-full max-w-[430px]">
          <div className="rounded-3xl border border-slate-200/80 dark:border-white/10 bg-white dark:bg-[#111627] p-7 sm:p-9 shadow-2xl shadow-indigo-950/10">
            {/* STEP 1: STUDENT ID */}
            {mode === 'id_step' && (
              <>
                <div className="mb-6 flex flex-col items-center text-center">
                  <BrandMark size="lg" />
                  <h2 className="mt-5 font-display text-2xl font-bold text-slate-900 dark:text-white">
                    Welcome back!
                  </h2>
                  <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                    Let&apos;s get you learning again.
                  </p>
                </div>

                {error && (
                  <div className="mb-4 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs font-medium text-rose-600 dark:text-rose-300">
                    {error}
                  </div>
                )}

                <form onSubmit={handleContinueId} className="space-y-4">
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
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
                      className="w-full rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#0B0F1C] px-4 py-3 font-mono text-sm text-slate-900 dark:text-white placeholder:font-sans placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/25"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 transition hover:from-indigo-500 hover:to-violet-500 disabled:opacity-60"
                  >
                    {loading ? 'Checking ID...' : 'Continue'}
                  </button>
                </form>

                <div className="mt-5 text-center text-xs text-slate-500 dark:text-slate-400">
                  New here?{' '}
                  <button
                    type="button"
                    onClick={() => {
                      setError(null);
                      setMode('register');
                    }}
                    className="font-semibold text-indigo-600 dark:text-indigo-400 underline underline-offset-4 hover:text-indigo-500"
                  >
                    Create account
                  </button>
                </div>

                <div className="mt-6 border-t border-slate-100 dark:border-white/10 pt-4">
                  <button
                    type="button"
                    onClick={fillDemoStudent}
                    className="flex w-full items-center justify-between rounded-xl border border-indigo-500/20 bg-indigo-500/[0.06] px-3.5 py-2.5 text-left text-xs transition hover:bg-indigo-500/10"
                  >
                    <div>
                      <span className="font-semibold text-indigo-600 dark:text-indigo-300">
                        Quick Demo Student Login
                      </span>
                      <span className="block font-mono text-[11px] text-slate-500 dark:text-slate-400">
                        ID: 504096 · PIN: 1234 (Syed Muhammad Aayan)
                      </span>
                    </div>
                    <span className="rounded-lg bg-indigo-600 px-2.5 py-1 text-[11px] font-semibold text-white">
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
                  className="mb-4 inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400 hover:text-indigo-500"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span className="font-mono font-semibold text-slate-700 dark:text-slate-200">
                    {studentIdInput}
                  </span>
                  <span>· change</span>
                </button>

                <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
                  Enter your PIN
                </h2>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                  {verifiedName ? `Hi ${verifiedName.split(' ')[0]} — ` : ''}Just 4 digits to go 🔒
                </p>

                {error && (
                  <div className="mt-4 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs font-medium text-rose-600 dark:text-rose-300">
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
                          className="h-14 w-full rounded-xl border-2 border-slate-200 dark:border-white/15 bg-slate-50 dark:bg-[#0B0F1C] text-center font-mono text-xl font-bold text-slate-900 dark:text-white focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/25"
                        />
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={() => setShowPin((s) => !s)}
                      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#0B0F1C] text-slate-500 hover:text-slate-800 dark:hover:text-white"
                      title={showPin ? 'Hide PIN' : 'Show PIN'}
                    >
                      {showPin ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 transition hover:from-indigo-500 hover:to-violet-500 disabled:opacity-60"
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
                    className="text-xs font-medium text-slate-500 dark:text-slate-400 underline underline-offset-4 hover:text-indigo-500"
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
                  className="mb-4 inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-indigo-500"
                >
                  <ArrowLeft className="h-3.5 w-3.5" /> Back to PIN login
                </button>
                <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                  Reset 4-digit PIN
                </h2>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Verify your registered Email or CNIC for Student ID{' '}
                  <span className="font-mono font-semibold">{studentIdInput}</span>.
                </p>

                {error && (
                  <div className="mt-3 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2 text-xs text-rose-500">
                    {error}
                  </div>
                )}

                <form onSubmit={handleResetPin} className="mt-4 space-y-3.5">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Registered Email or CNIC
                    </label>
                    <input
                      type="text"
                      required
                      value={resetIdentifier}
                      onChange={(e) => setResetIdentifier(e.target.value)}
                      placeholder="e.g. canvalogin.ayaan@gmail.com"
                      className="w-full rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#0B0F1C] px-3.5 py-2.5 text-sm text-slate-900 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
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
                      className="w-full rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#0B0F1C] px-3.5 py-2.5 font-mono text-sm text-slate-900 dark:text-white"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full rounded-xl bg-indigo-600 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500"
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
                  className="mb-3 inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-indigo-500"
                >
                  <ArrowLeft className="h-3.5 w-3.5" /> Back to login
                </button>
                <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
                  Student Registration
                </h2>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Register to receive your official 6-digit Student ID &amp; 4-digit PIN.
                </p>

                {error && (
                  <div className="mt-3 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2 text-xs text-rose-500">
                    {error}
                  </div>
                )}

                <form onSubmit={handleRegister} className="mt-4 space-y-3 max-h-[62vh] overflow-y-auto pr-1">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={regForm.full_name}
                      onChange={(e) => setRegForm({ ...regForm, full_name: e.target.value })}
                      placeholder="e.g. Muhammad Bilal Khan"
                      className="w-full rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#0B0F1C] px-3.5 py-2.5 text-sm text-slate-900 dark:text-white"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                        Email *
                      </label>
                      <input
                        type="email"
                        required
                        value={regForm.email}
                        onChange={(e) => setRegForm({ ...regForm, email: e.target.value })}
                        placeholder="you@gmail.com"
                        className="w-full rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#0B0F1C] px-3 py-2 text-sm text-slate-900 dark:text-white"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                        Phone
                      </label>
                      <input
                        type="text"
                        value={regForm.phone}
                        onChange={(e) => setRegForm({ ...regForm, phone: e.target.value })}
                        placeholder="+923001234567"
                        className="w-full rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#0B0F1C] px-3 py-2 text-sm text-slate-900 dark:text-white"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                        CNIC
                      </label>
                      <input
                        type="text"
                        value={regForm.cnic}
                        onChange={(e) => setRegForm({ ...regForm, cnic: e.target.value })}
                        placeholder="42101-1234567-1"
                        className="w-full rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#0B0F1C] px-3 py-2 font-mono text-xs text-slate-900 dark:text-white"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                        Gender
                      </label>
                      <select
                        value={regForm.gender}
                        onChange={(e) => setRegForm({ ...regForm, gender: e.target.value })}
                        className="w-full rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#0B0F1C] px-3 py-2 text-sm text-slate-900 dark:text-white"
                      >
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Select Course &amp; Batch
                    </label>
                    <select
                      value={regForm.batch_id}
                      onChange={(e) => setRegForm({ ...regForm, batch_id: e.target.value })}
                      className="w-full rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#0B0F1C] px-3 py-2 text-xs text-slate-900 dark:text-white"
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
                      <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                        Area / City
                      </label>
                      <input
                        type="text"
                        value={regForm.area}
                        onChange={(e) => setRegForm({ ...regForm, area: e.target.value })}
                        placeholder="North Karachi"
                        className="w-full rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#0B0F1C] px-3 py-2 text-xs text-slate-900 dark:text-white"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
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
                        className="w-full rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#0B0F1C] px-3 py-2 font-mono text-xs text-slate-900 dark:text-white"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Address &amp; Education
                    </label>
                    <input
                      type="text"
                      value={regForm.education}
                      onChange={(e) => setRegForm({ ...regForm, education: e.target.value })}
                      placeholder="e.g. Intermediate · Adamjee Science College · 2026"
                      className="w-full rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#0B0F1C] px-3 py-2 text-xs text-slate-900 dark:text-white"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="mt-2 w-full rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 hover:from-indigo-500 hover:to-violet-500 disabled:opacity-60"
                  >
                    {loading ? 'Generating Student ID & PIN...' : 'Register & Get Student ID + PIN'}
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
                <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
                  Registration Complete!
                </h2>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Save your Student ID and 4-digit PIN below to sign in anytime.
                </p>

                <div className="mt-5 space-y-3 rounded-2xl border border-indigo-500/25 bg-indigo-500/[0.06] p-4 text-left">
                  <div className="flex items-center justify-between rounded-xl bg-white dark:bg-[#0B0F1C] px-3.5 py-2.5 border border-slate-200/70 dark:border-white/10">
                    <div>
                      <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        Student ID
                      </span>
                      <span className="font-mono text-lg font-bold text-indigo-600 dark:text-indigo-300">
                        {issuedCreds.student_id}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => copyValue('id', issuedCreds.student_id)}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-white/10 px-2.5 py-1 text-xs font-semibold text-slate-600 dark:text-slate-300"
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

                  <div className="flex items-center justify-between rounded-xl bg-white dark:bg-[#0B0F1C] px-3.5 py-2.5 border border-slate-200/70 dark:border-white/10">
                    <div>
                      <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        4-Digit Login PIN
                      </span>
                      <span className="font-mono text-lg font-bold text-emerald-600 dark:text-emerald-400 tracking-widest">
                        {issuedCreds.pin}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => copyValue('pin', issuedCreds.pin)}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-white/10 px-2.5 py-1 text-xs font-semibold text-slate-600 dark:text-slate-300"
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
                  className="mt-5 w-full rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 hover:from-indigo-500 hover:to-violet-500"
                >
                  Continue to PIN Sign In →
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
