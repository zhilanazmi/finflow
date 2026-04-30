import React, { useState, useCallback, useRef, useEffect } from 'react';
import { LogIn, UserPlus, Mail, Lock, Eye, EyeOff, Check, X, Shield, AlertTriangle, Clock } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

// Rate limiter for brute force protection
const useRateLimiter = (maxAttempts: number, windowMs: number) => {
  const attemptsRef = useRef<number[]>([]);

  const isRateLimited = useCallback(() => {
    const now = Date.now();
    // Clean old attempts outside the window
    attemptsRef.current = attemptsRef.current.filter(t => now - t < windowMs);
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

  // Rate limiter: max 5 attempts per 2 minutes
  const { isRateLimited, recordAttempt, getRemainingCooldown } = useRateLimiter(5, 120_000);

  // Cooldown timer
  useEffect(() => {
    if (cooldownSeconds <= 0) return;
    const timer = setInterval(() => {
      setCooldownSeconds(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [cooldownSeconds]);

  // Password validation regex patterns
  const passwordValidation = {
    minLength: /.{8,}/,
    hasUpperCase: /[A-Z]/,
    hasLowerCase: /[a-z]/,
    hasNumber: /\d/,
    hasSpecialChar: /[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?`~]/,
    noCommonPatterns: (pwd: string) => {
      const commonPatterns = [
        'password', '12345678', 'qwerty', 'abc123', 'letmein',
        'admin', 'welcome', 'monkey', 'dragon', 'master',
        '111111', '000000', 'iloveyou', 'trustno1', 'sunshine'
      ];
      return !commonPatterns.some(pattern => pwd.toLowerCase().includes(pattern));
    },
  };

  // Validate password
  const validatePassword = (pwd: string) => {
    const requirements = [
      { regex: passwordValidation.minLength, message: 'Minimal 8 karakter' },
      { regex: passwordValidation.hasUpperCase, message: 'Huruf besar (A-Z)' },
      { regex: passwordValidation.hasLowerCase, message: 'Huruf kecil (a-z)' },
      { regex: passwordValidation.hasNumber, message: 'Angka (0-9)' },
      { regex: passwordValidation.hasSpecialChar, message: 'Karakter spesial (!@#$%...)' },
    ];

    const failedRequirements = requirements.filter(req => !req.regex.test(pwd));
    
    if (!passwordValidation.noCommonPatterns(pwd)) {
      setPasswordError('Password terlalu umum. Gunakan kombinasi yang lebih unik.');
      return false;
    }

    if (failedRequirements.length > 0) {
      setPasswordError(`Password harus mengandung: ${failedRequirements.map(req => req.message).join(', ')}`);
      return false;
    }
    
    setPasswordError('');
    return true;
  };

  // Check individual password requirements
  const getPasswordRequirements = (pwd: string) => [
    { text: 'Minimal 8 karakter', met: passwordValidation.minLength.test(pwd) },
    { text: 'Huruf besar (A-Z)', met: passwordValidation.hasUpperCase.test(pwd) },
    { text: 'Huruf kecil (a-z)', met: passwordValidation.hasLowerCase.test(pwd) },
    { text: 'Angka (0-9)', met: passwordValidation.hasNumber.test(pwd) },
    { text: 'Karakter spesial (!@#$%...)', met: passwordValidation.hasSpecialChar.test(pwd) },
    { text: 'Bukan password umum', met: passwordValidation.noCommonPatterns(pwd) },
  ];

  // Calculate password strength score (0-100)
  const getPasswordStrength = (pwd: string): { score: number; label: string; color: string } => {
    if (!pwd) return { score: 0, label: '', color: '' };

    let score = 0;
    
    // Length points
    if (pwd.length >= 8) score += 15;
    if (pwd.length >= 12) score += 10;
    if (pwd.length >= 16) score += 5;

    // Character variety
    if (passwordValidation.hasUpperCase.test(pwd)) score += 15;
    if (passwordValidation.hasLowerCase.test(pwd)) score += 10;
    if (passwordValidation.hasNumber.test(pwd)) score += 15;
    if (passwordValidation.hasSpecialChar.test(pwd)) score += 20;

    // Pattern checks
    if (passwordValidation.noCommonPatterns(pwd)) score += 10;

    // Penalty for repeated characters
    const repeats = pwd.match(/(.)\1{2,}/g);
    if (repeats) score -= repeats.length * 5;

    score = Math.max(0, Math.min(100, score));

    if (score < 30) return { score, label: 'Sangat Lemah', color: 'bg-red-500' };
    if (score < 50) return { score, label: 'Lemah', color: 'bg-orange-500' };
    if (score < 70) return { score, label: 'Cukup', color: 'bg-yellow-500' };
    if (score < 90) return { score, label: 'Kuat', color: 'bg-emerald-500' };
    return { score, label: 'Sangat Kuat', color: 'bg-emerald-600' };
  };

  // Sanitize email input
  const sanitizeEmail = (input: string): string => {
    return input
      .trim()
      .toLowerCase()
      .replace(/[<>'";&]/g, ''); // strip potentially dangerous characters
  };

  const handleEmailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const sanitized = sanitizeEmail(e.target.value);
    setEmail(sanitized);
    setGeneralError('');
  };

  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newPassword = e.target.value;
    setPassword(newPassword);
    setGeneralError('');
    
    if (isSignUp && newPassword) {
      validatePassword(newPassword);
    } else {
      setPasswordError('');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setGeneralError('');
    
    if (!email || !password) {
      setGeneralError('Email dan password tidak boleh kosong.');
      return;
    }

    // Validate email format
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    if (!emailRegex.test(email)) {
      setGeneralError('Format email tidak valid.');
      return;
    }

    // Check rate limiting
    if (isRateLimited()) {
      const remaining = getRemainingCooldown();
      setCooldownSeconds(remaining);
      setGeneralError(`Terlalu banyak percobaan. Silakan tunggu ${remaining} detik sebelum mencoba lagi.`);
      return;
    }

    // Validate password for sign up
    if (isSignUp && !validatePassword(password)) {
      return;
    }

    if (isSignUp && password !== confirmPassword) {
      setGeneralError('Konfirmasi password tidak cocok.');
      return;
    }

    setIsLoading(true);
    recordAttempt();

    try {
      if (isSignUp) {
        const { error } = await signUp(email, password);
        if (error) {
          // Generic error to avoid leaking info about existing accounts
          setGeneralError('Pendaftaran gagal. Periksa kembali data Anda atau coba gunakan email lain.');
        }
      } else {
        const { error } = await signIn(email, password);
        if (error) {
          // Generic error to prevent user enumeration
          setGeneralError('Email atau password salah. Silakan coba lagi.');
        }
      }
    } catch  {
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
  const allRequirementsMet = isSignUp && password ? getPasswordRequirements(password).every(r => r.met) : true;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900 flex items-center justify-center p-4 transition-colors duration-300">
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-8 fade-in">
          <div className="flex items-center justify-center space-x-4 mb-6">
            <div className="p-4 bg-white/90 dark:bg-slate-800/90 border border-slate-200/80 dark:border-slate-700/80 rounded-3xl shadow-xl backdrop-blur-sm relative overflow-hidden">
              <img
                src="/FinFlowBawah-removebg.png"
                alt="FinFlow"
                className="w-12 h-12 object-contain relative z-10"
              />
              <div className="absolute inset-0 bg-gradient-to-br from-emerald-50/80 via-transparent to-blue-50/80 dark:from-emerald-500/10 dark:via-transparent dark:to-blue-500/10" />
            </div>
          </div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-emerald-600 to-blue-600 dark:from-emerald-400 dark:to-blue-400 bg-clip-text text-transparent mb-2">
            FinFlow
          </h1>
          <p className="text-slate-600 dark:text-slate-300 text-lg font-medium">
            Kelola keuangan pribadi Anda dengan mudah
          </p>
        </div>

        {/* Auth Form */}
        <div className="glass-effect dark:glass-effect-dark rounded-3xl p-8 border border-white/20 dark:border-slate-700/50 shadow-2xl fade-in" style={{ animationDelay: '200ms' }}>
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-200 mb-2">
              {isSignUp ? 'Buat Akun Baru' : 'Masuk ke Akun'}
            </h2>
            <p className="text-slate-600 dark:text-slate-300">
              {isSignUp 
                ? 'Daftar untuk mulai mengelola keuangan Anda' 
                : 'Masuk untuk melanjutkan ke dashboard Anda'
              }
            </p>
          </div>

          {/* General Error Message */}
          {generalError && (
            <div className="mb-6 p-4 rounded-2xl bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800/50 flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-red-500 dark:text-red-400 mt-0.5 shrink-0" />
              <p className="text-sm font-medium text-red-700 dark:text-red-300">{generalError}</p>
            </div>
          )}

          {/* Rate Limit Cooldown Banner */}
          {cooldownSeconds > 0 && (
            <div className="mb-6 p-4 rounded-2xl bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800/50 flex items-center gap-3">
              <Clock className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0" />
              <p className="text-sm font-medium text-amber-700 dark:text-amber-300">
                Tunggu {cooldownSeconds} detik sebelum mencoba lagi
              </p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6" noValidate>
            {/* Email */}
            <div>
              <label htmlFor="email" className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-3">
                Email
              </label>
              <div className="relative">
                <div className="absolute left-4 top-1/2 transform -translate-y-1/2 p-2 bg-slate-100 dark:bg-slate-700 rounded-xl">
                  <Mail className="text-slate-600 dark:text-slate-300 w-5 h-5" />
                </div>
                <input
                  type="email"
                  id="email"
                  value={email}
                  onChange={handleEmailChange}
                  className="w-full pl-16 pr-4 py-4 border-2 border-slate-200 dark:border-slate-600 rounded-2xl focus:ring-4 focus:ring-emerald-500/20 focus:border-emerald-500 text-lg font-medium bg-white/60 dark:bg-slate-800/60 dark:text-slate-200 backdrop-blur-sm input-focus transition-all duration-200"
                  placeholder="nama@email.com"
                  required
                  autoComplete={isSignUp ? 'email' : 'username'}
                  spellCheck={false}
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label htmlFor="password" className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-3">
                Password
              </label>
              <div className="relative">
                <div className="absolute left-4 top-1/2 transform -translate-y-1/2 p-2 bg-slate-100 dark:bg-slate-700 rounded-xl">
                  <Lock className="text-slate-600 dark:text-slate-300 w-5 h-5" />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  id="password"
                  value={password}
                  onChange={handlePasswordChange}
                  className={`w-full pl-16 pr-16 py-4 border-2 rounded-2xl focus:ring-4 focus:ring-emerald-500/20 text-lg font-medium bg-white/60 dark:bg-slate-800/60 dark:text-slate-200 backdrop-blur-sm input-focus transition-all duration-200 ${
                    passwordError 
                      ? 'border-red-500 dark:border-red-400 focus:border-red-500' 
                      : 'border-slate-200 dark:border-slate-600 focus:border-emerald-500'
                  }`}
                  placeholder="Masukkan password"
                  required
                  autoComplete={isSignUp ? 'new-password' : 'current-password'}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 transform -translate-y-1/2 p-2 text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors duration-200"
                  tabIndex={-1}
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
              
              {/* Password Strength Meter (only show for sign up) */}
              {isSignUp && password && (
                <div className="mt-3 space-y-3">
                  {/* Strength Bar */}
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Kekuatan Password</span>
                      <span className={`text-xs font-bold ${
                        passwordStrength.score < 30 ? 'text-red-600 dark:text-red-400' :
                        passwordStrength.score < 50 ? 'text-orange-600 dark:text-orange-400' :
                        passwordStrength.score < 70 ? 'text-yellow-600 dark:text-yellow-400' :
                        'text-emerald-600 dark:text-emerald-400'
                      }`}>
                        {passwordStrength.label}
                      </span>
                    </div>
                    <div className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ease-out ${passwordStrength.color}`}
                        style={{ width: `${passwordStrength.score}%` }}
                      />
                    </div>
                  </div>

                  {/* Requirements Checklist */}
                  <div>
                    <p className="text-sm font-medium text-slate-600 dark:text-slate-300 mb-2">Persyaratan Password:</p>
                    <div className="grid grid-cols-1 gap-1.5">
                      {getPasswordRequirements(password).map((req, index) => (
                        <div key={index} className="flex items-center space-x-2">
                          {req.met ? (
                            <Check className="w-4 h-4 text-emerald-500" />
                          ) : (
                            <X className="w-4 h-4 text-red-500" />
                          )}
                          <span className={`text-sm ${req.met ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'}`}>
                            {req.text}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
              
              {/* Password Error Message */}
              {passwordError && (
                <p className="text-red-600 dark:text-red-400 text-sm mt-2 font-medium">{passwordError}</p>
              )}
            </div>

            {/* Confirm Password (Sign Up only) */}
            {isSignUp && (
              <div>
                <label htmlFor="confirmPassword" className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-3">
                  Konfirmasi Password
                </label>
                <div className="relative">
                  <div className="absolute left-4 top-1/2 transform -translate-y-1/2 p-2 bg-slate-100 dark:bg-slate-700 rounded-xl">
                    <Lock className="text-slate-600 dark:text-slate-300 w-5 h-5" />
                  </div>
                  <input
                    type={showConfirmPassword ? 'text' : 'password'}
                    id="confirmPassword"
                    value={confirmPassword}
                    onChange={(e) => { setConfirmPassword(e.target.value); setGeneralError(''); }}
                    className={`w-full pl-16 pr-16 py-4 border-2 rounded-2xl focus:ring-4 focus:ring-emerald-500/20 text-lg font-medium bg-white/60 dark:bg-slate-800/60 dark:text-slate-200 backdrop-blur-sm input-focus transition-all duration-200 ${
                      confirmPassword && password !== confirmPassword
                        ? 'border-red-500 dark:border-red-400 focus:border-red-500'
                        : 'border-slate-200 dark:border-slate-600 focus:border-emerald-500'
                    }`}
                    placeholder="Konfirmasi password"
                    required
                    autoComplete="new-password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-4 top-1/2 transform -translate-y-1/2 p-2 text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors duration-200"
                    tabIndex={-1}
                  >
                    {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
                {isSignUp && password && confirmPassword && password !== confirmPassword && (
                  <p className="text-red-600 dark:text-red-400 text-sm mt-2 font-medium">Password tidak cocok</p>
                )}
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading || cooldownSeconds > 0 || (isSignUp && (password !== confirmPassword || !allRequirementsMet))}
              className="w-full py-4 px-6 bg-gradient-to-r from-emerald-500 to-blue-600 text-white rounded-2xl hover:from-emerald-600 hover:to-blue-700 transition-all duration-300 font-bold text-lg button-press focus-ring shadow-lg shadow-emerald-500/30 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <div className="flex items-center justify-center space-x-3">
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>{isSignUp ? 'Mendaftar...' : 'Masuk...'}</span>
                </div>
              ) : (
                <div className="flex items-center justify-center space-x-3">
                  {isSignUp ? <UserPlus className="w-5 h-5" /> : <LogIn className="w-5 h-5" />}
                  <span>{isSignUp ? 'Daftar' : 'Masuk'}</span>
                </div>
              )}
            </button>
          </form>

          {/* Toggle Mode */}
          <div className="mt-8 text-center">
            <p className="text-slate-600 dark:text-slate-300 mb-4">
              {isSignUp ? 'Sudah punya akun?' : 'Belum punya akun?'}
            </p>
            <button
              onClick={toggleMode}
              className="text-emerald-600 dark:text-emerald-400 hover:text-emerald-700 dark:hover:text-emerald-300 font-bold text-lg hover:underline transition-colors duration-200"
            >
              {isSignUp ? 'Masuk di sini' : 'Daftar di sini'}
            </button>
          </div>
        </div>

        {/* Security Info Footer */}
        <div className="text-center mt-8 fade-in" style={{ animationDelay: '400ms' }}>
          <div className="flex items-center justify-center space-x-2 mb-2">
            <Shield className="w-4 h-4 text-emerald-500" />
            <span className="text-sm font-semibold text-slate-600 dark:text-slate-300">Aman & Terpercaya</span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed max-w-xs mx-auto">
            Data Anda dilindungi dengan enkripsi end-to-end. Kami tidak pernah menyimpan password dalam bentuk teks biasa.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Auth;
