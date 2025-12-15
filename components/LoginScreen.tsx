
import React, { useState, useEffect } from 'react';
import { User, Tenant } from '../types';
import { authenticateUser } from '../services/mockAuth';
import { Mail, Lock, Eye, EyeOff, ArrowRight, Loader2, ShieldCheck, AlertCircle, Store, Smartphone, Zap, UserCog, ShoppingCart } from 'lucide-react';

interface LoginScreenProps {
  onLogin: (user: User, tenant: Tenant) => void;
  onBack: () => void;
}

type AuthStep = 'credentials' | '2fa' | 'forgot-password';

export const LoginScreen: React.FC<LoginScreenProps> = ({ onLogin, onBack }) => {
  const [step, setStep] = useState<AuthStep>('credentials');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [twoFaCode, setTwoFaCode] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  
  // Security: Persistent Rate Limiting
  const [isLocked, setIsLocked] = useState(false);
  const MAX_ATTEMPTS = 5;
  const LOCKOUT_DURATION = 30000; // 30 seconds

  useEffect(() => {
    const lockUntil = sessionStorage.getItem('login_lock_until');
    if (lockUntil) {
        const remaining = parseInt(lockUntil) - Date.now();
        if (remaining > 0) {
            setIsLocked(true);
            const timer = setTimeout(() => {
                setIsLocked(false);
                sessionStorage.removeItem('login_lock_until');
                sessionStorage.removeItem('login_attempts');
            }, remaining);
            return () => clearTimeout(timer);
        } else {
            sessionStorage.removeItem('login_lock_until');
        }
    }
  }, []);

  const handleFailedAttempt = () => {
      const currentAttempts = parseInt(sessionStorage.getItem('login_attempts') || '0') + 1;
      sessionStorage.setItem('login_attempts', currentAttempts.toString());
      
      if (currentAttempts >= MAX_ATTEMPTS) {
          const lockTime = Date.now() + LOCKOUT_DURATION;
          sessionStorage.setItem('login_lock_until', lockTime.toString());
          setIsLocked(true);
          setError(`Too many failed attempts. Account locked for ${LOCKOUT_DURATION/1000} seconds.`);
          setTimeout(() => {
              setIsLocked(false);
              sessionStorage.removeItem('login_lock_until');
              sessionStorage.removeItem('login_attempts');
              setError('');
          }, LOCKOUT_DURATION);
      } else {
          setError('Invalid email or password.');
      }
  };

  const [tempUser, setTempUser] = useState<User | null>(null);
  const [tempTenant, setTempTenant] = useState<Tenant | null>(null);

  const validateEmail = (email: string) => {
    // Basic regex for format, mostly relied on server-side validation in real apps
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  };

  const handleCredentialsSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (isLocked) return;

    const trimmedEmail = email.trim();
    const trimmedPassword = password.trim();

    if (!trimmedEmail || !trimmedPassword) {
      setError('Please fill in all fields.');
      return;
    }

    if (!validateEmail(trimmedEmail)) {
      setError('Please enter a valid email address.');
      return;
    }

    setIsLoading(true);

    try {
        const result = await authenticateUser(trimmedEmail, trimmedPassword);
        
        if (result) {
            const { user, tenant } = result;

            if (tenant.subscription?.status === 'cancelled') {
                setError('This workspace has been suspended. Contact support.');
                setIsLoading(false);
                return;
            }

            // Success - Reset attempts
            sessionStorage.removeItem('login_attempts');
            
            setTempUser(user);
            setTempTenant(tenant);
            setStep('2fa');
        } else {
            handleFailedAttempt();
        }
    } catch (err) {
        setError('An unexpected error occurred. Please try again.');
    } finally {
        setIsLoading(false);
    }
  };

  const handle2FaSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    await new Promise(resolve => setTimeout(resolve, 800));

    // Demo 2FA check
    if (twoFaCode === '123456') {
      if (tempUser && tempTenant) {
        onLogin(tempUser, tempTenant);
      }
    } else {
      setError('Invalid verification code.');
    }
    setIsLoading(false);
  };

  const quickFill = (role: 'admin' | 'tenant' | 'manager' | 'cashier') => {
      switch (role) {
          case 'admin':
              setEmail('admin@famepos.com');
              break;
          case 'tenant':
              setEmail('john@techhaven.com');
              break;
          case 'manager':
              setEmail('mike@techhaven.com');
              break;
          case 'cashier':
              setEmail('sarah@techhaven.com');
              break;
      }
      setPassword('password');
      setError('');
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateEmail(email)) {
        setError('Please enter your email address first.');
        return;
    }
    setIsLoading(true);
    await new Promise(resolve => setTimeout(resolve, 1500));
    setIsLoading(false);
    alert(`Password reset link sent to ${email}`);
    setStep('credentials');
  };

  useEffect(() => {
      if (step === '2fa') {
          setTwoFaCode('123456');
      }
  }, [step]);

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Left Panel - Branding (Hidden on mobile) */}
      <div className="hidden lg:flex lg:w-1/2 bg-slate-900 relative overflow-hidden flex-col justify-between p-12 text-white">
        <div className="z-10">
          <div className="flex items-center space-x-3 mb-8">
            <div className="bg-indigo-600 p-2 rounded-lg">
              <Store className="w-8 h-8 text-white" />
            </div>
            <span className="font-bold text-2xl tracking-tight">Fame POS</span>
          </div>
          <h2 className="text-4xl font-bold leading-tight mb-6">
            Manage your retail business <br /> with confidence.
          </h2>
          <p className="text-indigo-200 text-lg max-w-md">
            Secure, scalable, and intelligent point of sale for modern enterprises.
          </p>
        </div>

        <div className="z-10 space-y-4">
           <div className="flex items-center space-x-4 bg-white/10 p-4 rounded-xl backdrop-blur-sm border border-white/10">
              <ShieldCheck className="w-10 h-10 text-green-400" />
              <div>
                 <p className="font-bold">Enterprise Security</p>
                 <p className="text-sm text-indigo-200">Bank-grade encryption & 24/7 monitoring</p>
              </div>
           </div>
        </div>

        <div className="absolute top-0 left-0 w-full h-full z-0 opacity-30 pointer-events-none">
           <div className="absolute -top-24 -right-24 w-96 h-96 bg-indigo-600 rounded-full mix-blend-multiply filter blur-3xl animate-blob"></div>
           <div className="absolute top-1/2 -left-24 w-72 h-72 bg-purple-600 rounded-full mix-blend-multiply filter blur-3xl animate-blob animation-delay-2000"></div>
        </div>
      </div>

      {/* Right Panel - Login Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 relative">
        <button onClick={onBack} className="absolute top-8 left-8 text-slate-400 hover:text-slate-600 font-medium flex items-center transition-colors">
            <ArrowRight className="w-4 h-4 mr-2 rotate-180" /> Back to Home
        </button>

        <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8 border border-slate-100">
          
          <div className="text-center mb-8">
            <h1 className="text-2xl font-bold text-slate-900">
                {step === '2fa' ? 'Two-Factor Authentication' : step === 'forgot-password' ? 'Reset Password' : 'Sign in to your account'}
            </h1>
            <p className="text-slate-500 text-sm mt-2">
                {step === '2fa' ? 'Enter the 6-digit code sent to your device.' : step === 'forgot-password' ? 'Enter your email to receive recovery instructions.' : 'Enter your details to access your workspace.'}
            </p>
          </div>

          {error && (
            <div className="mb-6 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg flex items-start text-sm animate-in fade-in slide-in-from-top-2">
              <AlertCircle className="w-5 h-5 mr-2 flex-shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {step === 'credentials' && (
            <form onSubmit={handleCredentialsSubmit} className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Email address</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Mail className="h-5 w-5 text-slate-400" />
                  </div>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="block w-full pl-10 pr-3 py-2.5 border border-slate-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500 transition-colors placeholder:text-slate-400 sm:text-sm"
                    placeholder="you@company.com"
                    autoComplete="email"
                    disabled={isLocked}
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Password</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Lock className="h-5 w-5 text-slate-400" />
                  </div>
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="block w-full pl-10 pr-10 py-2.5 border border-slate-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500 transition-colors placeholder:text-slate-400 sm:text-sm"
                    placeholder="••••••••"
                    disabled={isLocked}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600"
                  >
                    {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                  </button>
                </div>
                <div className="flex justify-end mt-2">
                  <button 
                    type="button" 
                    onClick={() => { setStep('forgot-password'); setError(''); }}
                    className="text-sm font-medium text-indigo-600 hover:text-indigo-500"
                    disabled={isLocked}
                  >
                    Forgot password?
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading || isLocked}
                className="w-full flex justify-center py-3 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-70 disabled:cursor-not-allowed transition-all"
              >
                {isLoading ? <Loader2 className="animate-spin h-5 w-5" /> : isLocked ? 'Account Locked' : 'Sign In'}
              </button>
              
              <div className="mt-6 pt-4 border-t border-slate-100">
                  <p className="text-xs text-center text-slate-400 mb-3 uppercase tracking-wide font-bold">Quick Demo Login</p>
                  <div className="grid grid-cols-2 gap-3">
                      <button type="button" onClick={() => quickFill('admin')} disabled={isLocked} className="flex items-center justify-center text-xs bg-gray-50 hover:bg-yellow-50 text-gray-600 hover:text-yellow-700 border border-gray-200 hover:border-yellow-200 py-2 rounded transition-colors disabled:opacity-50">
                          <Zap size={12} className="mr-1 text-yellow-500" /> Super Admin
                      </button>
                      <button type="button" onClick={() => quickFill('tenant')} disabled={isLocked} className="flex items-center justify-center text-xs bg-gray-50 hover:bg-blue-50 text-gray-600 hover:text-blue-700 border border-gray-200 hover:border-blue-200 py-2 rounded transition-colors disabled:opacity-50">
                          <Zap size={12} className="mr-1 text-blue-500" /> Tenant Admin
                      </button>
                      <button type="button" onClick={() => quickFill('manager')} disabled={isLocked} className="flex items-center justify-center text-xs bg-gray-50 hover:bg-green-50 text-gray-600 hover:text-green-700 border border-gray-200 hover:border-green-200 py-2 rounded transition-colors disabled:opacity-50">
                          <UserCog size={12} className="mr-1 text-green-500" /> Manager
                      </button>
                      <button type="button" onClick={() => quickFill('cashier')} disabled={isLocked} className="flex items-center justify-center text-xs bg-gray-50 hover:bg-purple-50 text-gray-600 hover:text-purple-700 border border-gray-200 hover:border-purple-200 py-2 rounded transition-colors disabled:opacity-50">
                          <ShoppingCart size={12} className="mr-1 text-purple-500" /> Cashier
                      </button>
                  </div>
              </div>
            </form>
          )}

          {step === '2fa' && (
             <form onSubmit={handle2FaSubmit} className="space-y-6">
                <div className="bg-indigo-50 p-4 rounded-lg flex items-center justify-center">
                    <Smartphone className="w-12 h-12 text-indigo-600" />
                </div>
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1.5 text-center">Verification Code</label>
                    <input
                        type="text"
                        value={twoFaCode}
                        onChange={(e) => setTwoFaCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                        className="block w-full text-center tracking-[0.5em] text-2xl font-mono py-3 border border-slate-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500"
                        placeholder="000000"
                        autoFocus
                    />
                    <p className="text-xs text-center text-slate-500 mt-2">Demo Code: <span className="font-mono font-bold">123456</span></p>
                </div>

                <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full flex justify-center py-3 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-70 transition-all"
                >
                    {isLoading ? <Loader2 className="animate-spin h-5 w-5" /> : 'Verify & Login'}
                </button>
                <button
                    type="button"
                    onClick={() => setStep('credentials')}
                    className="w-full text-center text-sm text-slate-500 hover:text-slate-800"
                >
                    Back to Login
                </button>
             </form>
          )}

          {step === 'forgot-password' && (
              <form onSubmit={handleForgotPassword} className="space-y-5">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1.5">Email address</label>
                    <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="block w-full pl-3 pr-3 py-2.5 border border-slate-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500 transition-colors placeholder:text-slate-400 sm:text-sm"
                        placeholder="you@company.com"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full flex justify-center py-3 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-70 transition-all"
                  >
                    {isLoading ? <Loader2 className="animate-spin h-5 w-5" /> : 'Send Reset Link'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setStep('credentials')}
                    className="w-full text-center text-sm text-slate-500 hover:text-slate-800"
                  >
                    Back to Sign In
                  </button>
              </form>
          )}
          
          <div className="mt-8 pt-6 border-t border-slate-100">
            <div className="flex justify-center items-center space-x-2">
                 <ShieldCheck className="w-4 h-4 text-slate-400" />
                 <span className="text-xs text-slate-400">Secured by Fame POS Identity</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
