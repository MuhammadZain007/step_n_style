import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import AnimatedPage from '../components/AnimatedPage';

type AuthView = 'login' | 'signup' | 'forgot_password' | 'reset_password';

const LoginPage: React.FC = () => {
  const [view, setView] = useState<AuthView>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [resetCode, setResetCode] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const { login, signup, requestPasswordReset, resetPassword } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const from = location.state?.from?.pathname || '/';

  const clearState = () => {
    setError('');
    setMessage('');
    setIsLoading(false);
  };
  
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    clearState();
    if (!email || !password) {
      setError('Please enter both email and password.');
      return;
    }
    setIsLoading(true);
    try {
      await login(email, password);
      navigate(from, { replace: true });
    } catch (err: any) {
      setError(err.message || 'Failed to log in.');
      setIsLoading(false);
    }
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    clearState();
    if (password !== confirmPassword) {
        setError("Passwords do not match.");
        return;
    }
    if(password.length < 6) {
        setError("Password must be at least 6 characters long.");
        return;
    }
    setIsLoading(true);
    try {
        await signup(email, password);
        navigate(from, { replace: true });
    } catch(err: any) {
        setError(err.message || 'Failed to sign up.');
        setIsLoading(false);
    }
  };

  const handleRequestReset = async (e: React.FormEvent) => {
    e.preventDefault();
    clearState();
    if(!email){
        setError("Please enter your email address.");
        return;
    }
    setIsLoading(true);
    try {
        await requestPasswordReset(email);
        setMessage(`If an account with ${email} exists, a password reset code has been sent.`);
        setView('reset_password');
    } catch (err: any) {
        setError(err.message || 'Failed to request password reset.');
    } finally {
        setIsLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    clearState();
    if (!resetCode || !password) {
        setError("Please fill in all fields.");
        return;
    }
     if(password.length < 6) {
        setError("Password must be at least 6 characters long.");
        return;
    }
    setIsLoading(true);
    try {
        await resetPassword(email, resetCode, password);
        setMessage("Your password has been reset successfully! Please log in.");
        setView('login');
        setPassword('');
    } catch(err: any) {
        setError(err.message || 'Failed to reset password.');
    } finally {
        setIsLoading(false);
    }
  };
  
  const inputClasses = "w-full p-3 border border-gray-700 rounded-md bg-gray-800 text-white focus:ring-brand-accent focus:border-brand-accent";

  const renderForm = () => {
    switch (view) {
      case 'signup':
        return (
          <form onSubmit={handleSignup} className="space-y-6">
            <h1 className="text-3xl font-extrabold text-center text-brand-secondary">Create Account</h1>
            <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="Email Address" required className={inputClasses} />
            <div className="relative">
                <input type={showPassword ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)} placeholder="Password" required className={inputClasses} />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute inset-y-0 right-0 px-3 flex items-center text-gray-400 hover:text-brand-accent">
                    <i data-lucide={showPassword ? 'eye-off' : 'eye'} className="w-5 h-5"></i>
                </button>
            </div>
            <div className="relative">
                <input type={showConfirmPassword ? 'text' : 'password'} value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} placeholder="Confirm Password" required className={inputClasses} />
                 <button type="button" onClick={() => setShowConfirmPassword(!showConfirmPassword)} className="absolute inset-y-0 right-0 px-3 flex items-center text-gray-400 hover:text-brand-accent">
                    <i data-lucide={showConfirmPassword ? 'eye-off' : 'eye'} className="w-5 h-5"></i>
                </button>
            </div>
            <button type="submit" disabled={isLoading} className="w-full bg-brand-accent text-white py-3 rounded-lg font-bold hover:bg-brand-accent-dark disabled:bg-gray-600">{isLoading ? 'Signing up...' : 'Sign Up'}</button>
            <p className="text-center text-sm text-gray-400">Already have an account? <button type="button" onClick={() => { setView('login'); clearState(); }} className="font-semibold text-brand-accent hover:underline">Sign In</button></p>
          </form>
        );
      case 'forgot_password':
        return (
             <form onSubmit={handleRequestReset} className="space-y-6">
                <h1 className="text-3xl font-extrabold text-center text-brand-secondary">Forgot Password</h1>
                <p className="text-sm text-center text-gray-400">Enter your email and we'll send you a code to reset your password.</p>
                <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="Email Address" required className={inputClasses} />
                <button type="submit" disabled={isLoading} className="w-full bg-brand-accent text-white py-3 rounded-lg font-bold hover:bg-brand-accent-dark disabled:bg-gray-600">{isLoading ? 'Sending...' : 'Send Reset Code'}</button>
                <p className="text-center text-sm"><button type="button" onClick={() => { setView('login'); clearState(); }} className="font-semibold text-brand-accent hover:underline">Back to Login</button></p>
            </form>
        );
      case 'reset_password':
        return (
             <form onSubmit={handleResetPassword} className="space-y-6">
                <h1 className="text-3xl font-extrabold text-center text-brand-secondary">Reset Password</h1>
                <p className="text-sm text-center text-gray-400">Enter the code you received and your new password. (For demo, check the browser console for the code).</p>
                <input type="text" value={resetCode} onChange={e => setResetCode(e.target.value)} placeholder="Reset Code" required className={inputClasses} />
                <div className="relative">
                    <input type={showPassword ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)} placeholder="New Password" required className={inputClasses} />
                    <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute inset-y-0 right-0 px-3 flex items-center text-gray-400 hover:text-brand-accent">
                        <i data-lucide={showPassword ? 'eye-off' : 'eye'} className="w-5 h-5"></i>
                    </button>
                </div>
                <button type="submit" disabled={isLoading} className="w-full bg-brand-accent text-white py-3 rounded-lg font-bold hover:bg-brand-accent-dark disabled:bg-gray-600">{isLoading ? 'Resetting...' : 'Reset Password'}</button>
             </form>
        );
      default: // login
        return (
          <form onSubmit={handleLogin} className="space-y-6">
            <h1 className="text-3xl font-extrabold text-center text-brand-secondary">Welcome Back</h1>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email Address" required className={inputClasses} />
            <div className="relative">
                <input type={showPassword ? 'text' : 'password'} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password" required className={inputClasses} />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute inset-y-0 right-0 px-3 flex items-center text-gray-400 hover:text-brand-accent">
                    <i data-lucide={showPassword ? 'eye-off' : 'eye'} className="w-5 h-5"></i>
                </button>
            </div>
             <div className="text-right text-sm">
                <button type="button" onClick={() => { setView('forgot_password'); clearState(); }} className="font-semibold text-brand-accent hover:underline">Forgot Password?</button>
            </div>
            <button type="submit" disabled={isLoading} className="w-full bg-brand-accent text-white py-3 rounded-lg font-bold hover:bg-brand-accent-dark disabled:bg-gray-600">{isLoading ? 'Logging in...' : 'Login'}</button>
            <p className="text-center text-sm text-gray-400">Don't have an account? <button type="button" onClick={() => { setView('signup'); clearState(); }} className="font-semibold text-brand-accent hover:underline">Sign Up</button></p>
          </form>
        );
    }
  }

  return (
    <AnimatedPage>
      <div className="container mx-auto px-6 py-20 flex justify-center items-center">
        <div className="w-full max-w-md">
          <div className="bg-gray-900 p-8 rounded-lg shadow-lg animate-fadeIn border border-gray-800">
            {error && <p className="text-red-400 text-sm mb-4 text-center p-3 bg-red-900/50 rounded-md">{error}</p>}
            {message && <p className="text-green-400 text-sm mb-4 text-center p-3 bg-green-900/50 rounded-md">{message}</p>}
            {renderForm()}
          </div>
        </div>
      </div>
    </AnimatedPage>
  );
};

export default LoginPage;