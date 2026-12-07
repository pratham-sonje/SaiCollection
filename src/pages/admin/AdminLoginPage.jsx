import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Eye, EyeOff, Lock, Mail, ShieldCheck } from 'lucide-react';
import { useAdminAuth } from '../../context/AdminAuthContext';
import { useStore } from '../../context/StoreContext';
import { apiRequest } from '../../services/api';

export default function AdminLoginPage() {
  const { admin, authLoading, login } = useAdminAuth();
  const { storeSettings, backendConnected, showToast } = useStore();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const [forgotMode, setForgotMode] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotMessage, setForgotMessage] = useState('');

  useEffect(() => {
    if (!authLoading && admin) {
      navigate('/admin/dashboard', { replace: true });
    }
  }, [admin, authLoading, navigate]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    if (!email.trim() || !password) {
      setErrorMsg('Please enter both your admin email and password.');
      return;
    }

    setSubmitting(true);
    try {
      await login(email.trim(), password);
      showToast('Welcome back to Store Admin!');
      navigate('/admin/dashboard', { replace: true });
    } catch (err) {
      setErrorMsg(err.message || 'Login failed. Please check your credentials.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleForgotSubmit = async (e) => {
    e.preventDefault();
    setForgotMessage('');
    if (!forgotEmail.trim()) return;
    try {
      const res = await apiRequest('/auth/forgot-password', {
        method: 'POST',
        body: JSON.stringify({ email: forgotEmail.trim() }),
      });
      setForgotMessage(res.message);
    } catch (err) {
      setForgotMessage(err.message || 'Unable to reach server.');
    }
  };

  return (
    <div className="min-h-[82vh] flex items-center justify-center px-4 py-12 bg-[var(--bg-secondary)]/50">
      <div className="w-full max-w-md rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-6 sm:p-8 shadow-lg space-y-6">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 mx-auto rounded-full bg-[#C6A46C]/15 text-[#C6A46C] flex items-center justify-center">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <p className="text-[11px] uppercase tracking-[0.22em] text-[#C6A46C] font-semibold">
            {storeSettings.brandName}
          </p>
          <h1 className="font-editorial text-3xl font-semibold">
            {forgotMode ? 'Reset Admin Password' : 'Store Owner Login'}
          </h1>
          <p className="text-xs text-[var(--text-muted)]">
            {forgotMode
              ? 'Enter your administrator email to receive recovery instructions.'
              : 'Sign in to add products, update prices, and manage store availability.'}
          </p>
        </div>

        {!backendConnected && (
          <div className="p-3.5 rounded-xl bg-amber-500/12 border border-amber-500/30 text-xs text-amber-800 dark:text-amber-200 leading-relaxed">
            <strong>Backend API Offline:</strong> Start the Node.js server in{' '}
            <code className="font-mono">backend/</code> (or configure{' '}
            <code className="font-mono">VITE_API_URL</code>) to authenticate and manage MongoDB
            products.
          </div>
        )}

        {!forgotMode ? (
          <form onSubmit={handleLogin} className="space-y-4">
            {errorMsg && (
              <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-xs text-red-600 dark:text-red-400">
                {errorMsg}
              </div>
            )}

            <div>
              <label className="block text-xs uppercase tracking-[0.16em] font-medium mb-1.5">
                Admin Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@saicollection.in"
                  autoComplete="email"
                  className="w-full pl-10 pr-4 py-3 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-subtle)] text-sm outline-none focus:border-[#C6A46C]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs uppercase tracking-[0.16em] font-medium mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  className="w-full pl-10 pr-11 py-3 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-subtle)] text-sm outline-none focus:border-[#C6A46C]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  aria-label="Toggle password visibility"
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[var(--text-muted)] hover:text-[#C6A46C]"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setForgotMode(true)}
                className="text-xs text-[#C6A46C] hover:underline"
              >
                Forgot password?
              </button>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 rounded-xl bg-[#111111] text-[#F7F6F2] dark:bg-[#C6A46C] dark:text-[#111111] text-xs uppercase tracking-[0.2em] font-semibold hover:opacity-90 transition-opacity disabled:opacity-50"
            >
              {submitting ? 'Signing In...' : 'Login to Dashboard'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleForgotSubmit} className="space-y-4">
            {forgotMessage && (
              <div className="p-3 rounded-lg bg-[#C6A46C]/15 border border-[#C6A46C]/35 text-xs">
                {forgotMessage}
              </div>
            )}

            <div>
              <label className="block text-xs uppercase tracking-[0.16em] font-medium mb-1.5">
                Admin Email Address
              </label>
              <input
                type="email"
                value={forgotEmail}
                onChange={(e) => setForgotEmail(e.target.value)}
                placeholder="admin@saicollection.in"
                className="w-full px-4 py-3 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-subtle)] text-sm outline-none focus:border-[#C6A46C]"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3.5 rounded-xl bg-[#111111] text-[#F7F6F2] dark:bg-[#C6A46C] dark:text-[#111111] text-xs uppercase tracking-[0.2em] font-semibold"
            >
              Request Recovery
            </button>

            <button
              type="button"
              onClick={() => setForgotMode(false)}
              className="w-full py-2 text-xs text-[var(--text-muted)] hover:text-[#C6A46C]"
            >
              ← Back to Login
            </button>
          </form>
        )}

        <div className="pt-4 border-t border-[var(--border-subtle)] text-center">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs text-[var(--text-muted)] hover:text-[#C6A46C]"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Return to Storefront
          </Link>
        </div>
      </div>
    </div>
  );
}
