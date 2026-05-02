import React, { useState, useCallback, useRef, useEffect } from 'react';
import { LogIn, UserPlus, Mail, Lock, Eye, EyeOff, Check, X, Shield, AlertTriangle, Clock } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

const useRateLimiter = (maxAttempts: number, windowMs: number) => {
  const attemptsRef = useRef<number[]>([]);

  const isRateLimited = useCallback(() => {
    const now = Date.now();
    attemptsRef.current = attemptsRef.current.filter((t) => now - t < windowMs);
    return attemptsRef.current.length >= maxAttempts;
  }, [maxAttempts, windowMs]);

  const recordAttempt = useCallback(() => {
    attemptsRef.current.push(Date.now());
  }, []);

  const getRemainingCooldown = useCallback(() => {
    if (!isRateLimited()) return 0;
    const oldest = attemptsRef.current[0];
    return Math.ceil((windowMs - (Date.now() - oldest)) / 1000);
  }, [isRateLimited, windowMs]);

  return { isRateLimited, recordAttempt, getRemainingCooldown };
};

const Auth: React.FC = () => {
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [passwordError, setPasswordError] = useState('');
  const [generalError, setGeneralError] = useState('');
  const [cooldownSeconds, setCooldownSeconds] = useState(0);
  const { signIn, signUp } = useAuth();
  const { isRateLimited, recordAttempt, getRemainingCooldown } = useRateLimiter(5, 120_000);

  useEffect(() => {
    if (cooldownSeconds <= 0) return;
    const timer = setInterval(() => {
      setCooldownSeconds((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [cooldownSeconds]);

  const passwordValidation = {
    minLength: /.{8,}/,
    hasUpperCase: /[A-Z]/,
    hasLowerCase: /[a-z]/,
    hasNumber: /\d/,
    hasSpecialChar: /[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?`~]/,
    noCommonPatterns: (pwd: string) => {
      const commonPatterns = ['password', '12345678', 'qwerty', 'abc123', 'letmein', 'admin', 'welcome', 'monkey', 'dragon', 'master', '111111', '000000', 'iloveyou', 'trustno1', 'sunshine'];
      return !commonPatterns.some((pattern) => pwd.toLowerCase().includes(pattern));
    },
  };

  const validatePassword = (pwd: string) => {
    const requirements = [
      { regex: passwordValidation.minLength, message: 'Minimal 8 karakter' },
      { regex: passwordValidation.hasUpperCase, message: 'Huruf besar (A-Z)' },
      { regex: passwordValidation.hasLowerCase, message: 'Huruf kecil (a-z)' },
      { regex: passwordValidation.hasNumber, message: 'Angka (0-9)' },
      { regex: passwordValidation.hasSpecialChar, message: 'Karakter spesial (!@#$%...)' },
    ];

    const failedRequirements = requirements.filter((req) => !req.regex.test(pwd));

    if (!passwordValidation.noCommonPatterns(pwd)) {
      setPasswordError('Password terlalu umum. Gunakan kombinasi yang lebih unik.');
      return false;
    }

    if (failedRequirements.length > 0) {
      setPasswordError(`Password harus mengandung: ${failedRequirements.map((req) => req.message).join(', ')}`);
      return false;
    }

    setPasswordError('');
    return true;
  };

  const getPasswordRequirements = (pwd: string) => [
    { text: 'Minimal 8 karakter', met: passwordValidation.minLength.test(pwd) },
    { text: 'Huruf besar (A-Z)', met: passwordValidation.hasUpperCase.test(pwd) },
    { text: 'Huruf kecil (a-z)', met: passwordValidation.hasLowerCase.test(pwd) },
    { text: 'Angka (0-9)', met: passwordValidation.hasNumber.test(pwd) },
    { text: 'Karakter spesial (!@#$%...)', met: passwordValidation.hasSpecialChar.test(pwd) },
    { text: 'Bukan password umum', met: passwordValidation.noCommonPatterns(pwd) },
  ];

  const getPasswordStrength = (pwd: string): { score: number; label: string; color: string } => {
    if (!pwd) return { score: 0, label: '', color: '' };

    let score = 0;
    if (pwd.length >= 8) score += 15;
    if (pwd.length >= 12) score += 10;
    if (pwd.length >= 16) score += 5;
    if (passwordValidation.hasUpperCase.test(pwd)) score += 15;
    if (passwordValidation.hasLowerCase.test(pwd)) score += 10;
    if (passwordValidation.hasNumber.test(pwd)) score += 15;
    if (passwordValidation.hasSpecialChar.test(pwd)) score += 20;
    if (passwordValidation.noCommonPatterns(pwd)) score += 10;

    const repeats = pwd.match(/(.)\1{2,}/g);
    if (repeats) score -= repeats.length * 5;

    score = Math.max(0, Math.min(100, score));

    if (score < 30) return { score, label: 'Sangat Lemah', color: 'bg-[#cb6d51]' };
    if (score < 50) return { score, label: 'Lemah', color: 'bg-[#d9867c]' };
    if (score < 70) return { score, label: 'Cukup', color: 'bg-[#e9b44c]' };
    if (score < 90) return { score, label: 'Kuat', color: 'bg-[#87986a]' };
    return { score, label: 'Sangat Kuat', color: 'bg-[#4f7c82]' };
  };

  const sanitizeEmail = (input: string): string => input.trim().toLowerCase().replace(/[<>'";&]/g, '');

  const handleEmailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setEmail(sanitizeEmail(e.target.value));
    setGeneralError('');
  };

  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newPassword = e.target.value;
    setPassword(newPassword);
    setGeneralError('');
    if (isSignUp && newPassword) validatePassword(newPassword);
    else setPasswordError('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setGeneralError('');

    if (!email || !password) {
      setGeneralError('Email dan password tidak boleh kosong.');
      return;
    }

    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    if (!emailRegex.test(email)) {
      setGeneralError('Format email tidak valid.');
      return;
    }

    if (isRateLimited()) {
      const remaining = getRemainingCooldown();
      setCooldownSeconds(remaining);
      setGeneralError(`Terlalu banyak percobaan. Tunggu ${remaining} detik sebelum mencoba lagi.`);
      return;
    }

    if (isSignUp && !validatePassword(password)) return;
    if (isSignUp && password !== confirmPassword) {
      setGeneralError('Konfirmasi password tidak cocok.');
      return;
    }

    setIsLoading(true);
    recordAttempt();

    try {
      if (isSignUp) {
        const { error } = await signUp(email, password);
        if (error) setGeneralError('Pendaftaran gagal. Periksa data atau gunakan email lain.');
      } else {
        const { error } = await signIn(email, password);
        if (error) setGeneralError('Email atau password salah. Silakan coba lagi.');
      }
    } catch {
      setGeneralError('Terjadi kesalahan. Silakan coba lagi nanti.');
    } finally {
      setIsLoading(false);
    }
  };

  const resetForm = () => {
    setEmail('');
    setPassword('');
    setConfirmPassword('');
    setShowPassword(false);
    setShowConfirmPassword(false);
    setPasswordError('');
    setGeneralError('');
  };

  const toggleMode = () => {
    setIsSignUp(!isSignUp);
    resetForm();
  };

  const passwordStrength = getPasswordStrength(password);
  const allRequirementsMet = isSignUp && password ? getPasswordRequirements(password).every((r) => r.met) : true;

  return (
    <div className="min-h-screen bg-[#f7edd9] flex items-center justify-center p-4 transition-colors duration-300 text-[#221f1a]">
      <div className="w-full max-w-md">
        <div className="text-center mb-8 fade-in">
          <div className="flex items-center justify-center mb-6">
            <div className="neo-panel bg-[#fff8ea] p-4 relative overflow-hidden inline-flex">
              <img src="/FinFlowBawah-removebg.png" alt="FinFlow" className="w-12 h-12 object-contain relative z-10" />
            </div>
          </div>
          <p className="text-xs font-black uppercase tracking-[0.22em] text-[#8e5a3c] mb-2">Secure Entry</p>
          <h1 className="text-4xl font-black uppercase text-[#221f1a] mb-2">FinFlow</h1>
          <p className="text-[#5f5649] text-base font-semibold">Kelola keuangan pribadi dengan alur yang jelas.</p>
        </div>

        <div className="neo-panel bg-[#fff4d6] p-8 fade-in" style={{ animationDelay: '200ms' }}>
          <div className="mb-8 flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-black uppercase tracking-[0.18em] text-[#8e5a3c]">{isSignUp ? 'Buat Akses Baru' : 'Masuk Sekarang'}</p>
              <h2 className="text-2xl font-black uppercase text-[#221f1a] mb-2">{isSignUp ? 'Daftar Akun' : 'Login Akun'}</h2>
              <p className="text-[#5f5649] font-semibold text-sm">{isSignUp ? 'Isi data, cek password, lalu daftar.' : 'Masuk untuk lanjut ke dashboard.'}</p>
            </div>
            <div className="neo-card bg-[#f9d66f] px-3 py-2 text-xs font-black uppercase text-[#221f1a]">Primary: {isSignUp ? 'Daftar' : 'Masuk'}</div>
          </div>

          {generalError && (
            <div className="mb-6 neo-card bg-[#f2c1af] p-4 flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-[#9b4a33] mt-0.5 shrink-0" />
              <p className="text-sm font-bold text-[#221f1a]">{generalError}</p>
            </div>
          )}

          {cooldownSeconds > 0 && (
            <div className="mb-6 neo-card bg-[#f9d66f] p-4 flex items-center gap-3">
              <Clock className="w-5 h-5 text-[#221f1a] shrink-0" />
              <p className="text-sm font-bold text-[#221f1a]">Tunggu {cooldownSeconds} detik sebelum mencoba lagi</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6" noValidate>
            <div>
              <label htmlFor="email" className="block text-sm font-black uppercase tracking-[0.16em] text-[#5f5649] mb-3">Email</label>
              <div className="relative">
                <div className="absolute left-4 top-1/2 -translate-y-1/2 p-2 bg-[#f5e8cb] border-[2px] border-[#221f1a] rounded-[12px]"><Mail className="text-[#5f5649] w-5 h-5" /></div>
                <input type="email" id="email" value={email} onChange={handleEmailChange} className="neo-input w-full pl-16 pr-4 py-4 text-lg font-bold text-[#221f1a] placeholder:text-[#8a7e70] focus:outline-none" placeholder="nama@email.com" required autoComplete={isSignUp ? 'email' : 'username'} spellCheck={false} />
              </div>
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-black uppercase tracking-[0.16em] text-[#5f5649] mb-3">Password</label>
              <div className="relative">
                <div className="absolute left-4 top-1/2 -translate-y-1/2 p-2 bg-[#f5e8cb] border-[2px] border-[#221f1a] rounded-[12px]"><Lock className="text-[#5f5649] w-5 h-5" /></div>
                <input type={showPassword ? 'text' : 'password'} id="password" value={password} onChange={handlePasswordChange} className={`neo-input w-full pl-16 pr-16 py-4 text-lg font-bold text-[#221f1a] placeholder:text-[#8a7e70] focus:outline-none ${passwordError ? 'border-[#cb6d51]' : ''}`} placeholder="Masukkan password" required autoComplete={isSignUp ? 'new-password' : 'current-password'} />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 p-2 text-[#5f5649] hover:text-[#221f1a] rounded-xl transition-colors duration-200" tabIndex={-1}>
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>

              {isSignUp && password && (
                <div className="mt-3 space-y-3">
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-xs font-black uppercase tracking-[0.12em] text-[#7b6d60]">Kekuatan Password</span>
                      <span className="text-xs font-black uppercase text-[#221f1a]">{passwordStrength.label}</span>
                    </div>
                    <div className="w-full h-3 bg-[#eadfc7] rounded-full overflow-hidden border-[2px] border-[#221f1a]">
                      <div className={`h-full rounded-full transition-all duration-500 ease-out ${passwordStrength.color}`} style={{ width: `${passwordStrength.score}%` }} />
                    </div>
                  </div>

                  <div className="neo-card bg-[#fff8ea] p-4">
                    <p className="text-sm font-black uppercase text-[#221f1a] mb-3">Checklist Password</p>
                    <div className="grid grid-cols-1 gap-1.5">
                      {getPasswordRequirements(password).map((req, index) => (
                        <div key={index} className="flex items-center space-x-2">
                          {req.met ? <Check className="w-4 h-4 text-[#4a6337]" /> : <X className="w-4 h-4 text-[#9b4a33]" />}
                          <span className={`text-sm font-semibold ${req.met ? 'text-[#4a6337]' : 'text-[#9b4a33]'}`}>{req.text}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {passwordError && <p className="text-[#9b4a33] text-sm mt-2 font-bold">{passwordError}</p>}
            </div>

            {isSignUp && (
              <div>
                <label htmlFor="confirmPassword" className="block text-sm font-black uppercase tracking-[0.16em] text-[#5f5649] mb-3">Konfirmasi Password</label>
                <div className="relative">
                  <div className="absolute left-4 top-1/2 -translate-y-1/2 p-2 bg-[#f5e8cb] border-[2px] border-[#221f1a] rounded-[12px]"><Lock className="text-[#5f5649] w-5 h-5" /></div>
                  <input type={showConfirmPassword ? 'text' : 'password'} id="confirmPassword" value={confirmPassword} onChange={(e) => { setConfirmPassword(e.target.value); setGeneralError(''); }} className={`neo-input w-full pl-16 pr-16 py-4 text-lg font-bold text-[#221f1a] placeholder:text-[#8a7e70] focus:outline-none ${confirmPassword && password !== confirmPassword ? 'border-[#cb6d51]' : ''}`} placeholder="Konfirmasi password" required autoComplete="new-password" />
                  <button type="button" onClick={() => setShowConfirmPassword(!showConfirmPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 p-2 text-[#5f5649] hover:text-[#221f1a] rounded-xl transition-colors duration-200" tabIndex={-1}>
                    {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
                {isSignUp && password && confirmPassword && password !== confirmPassword && <p className="text-[#9b4a33] text-sm mt-2 font-bold">Password tidak cocok</p>}
              </div>
            )}

            <button type="submit" disabled={isLoading || cooldownSeconds > 0 || (isSignUp && (password !== confirmPassword || !allRequirementsMet))} className="neo-button w-full py-4 px-6 bg-[#4f7c82] text-[#fff8ea] font-black text-lg uppercase tracking-[0.08em] disabled:opacity-50 disabled:cursor-not-allowed">
              {isLoading ? (
                <div className="flex items-center justify-center space-x-3"><div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /><span>{isSignUp ? 'Mendaftar...' : 'Masuk...'}</span></div>
              ) : (
                <div className="flex items-center justify-center space-x-3">{isSignUp ? <UserPlus className="w-5 h-5" /> : <LogIn className="w-5 h-5" />}<span>{isSignUp ? 'Daftar' : 'Masuk'}</span></div>
              )}
            </button>
          </form>

          <div className="mt-8 text-center">
            <p className="text-[#5f5649] mb-4 font-semibold">{isSignUp ? 'Sudah punya akun?' : 'Belum punya akun?'}</p>
            <button onClick={toggleMode} className="text-[#8e5a3c] hover:text-[#221f1a] font-black text-lg uppercase transition-colors duration-200">
              {isSignUp ? 'Masuk di sini' : 'Daftar di sini'}
            </button>
          </div>
        </div>

        <div className="text-center mt-8 fade-in" style={{ animationDelay: '400ms' }}>
          <div className="inline-flex items-center gap-2 mb-2 neo-card bg-[#d7e6df] px-3 py-2">
            <Shield className="w-4 h-4 text-[#2b5c61]" />
            <span className="text-sm font-black uppercase text-[#221f1a]">Aman & Terpercaya</span>
          </div>
          <p className="text-xs text-[#7b6d60] leading-relaxed max-w-xs mx-auto font-semibold">Data Anda dilindungi. Password tidak disimpan dalam bentuk teks biasa.</p>
        </div>
      </div>
    </div>
  );
};

export default Auth;
