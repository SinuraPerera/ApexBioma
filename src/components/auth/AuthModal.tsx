import React, { useEffect, useState } from 'react';
import { Eye, EyeOff, LockKeyhole, Mail, User, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const AuthModal: React.FC = () => {
  const {
    authModalOpen,
    authMode,
    openAuthModal,
    closeAuthModal,
    signIn,
    signUp,
  } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!authModalOpen) {
      setError('');
      setPassword('');
    }
  }, [authModalOpen]);

  if (!authModalOpen) return null;

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      if (authMode === 'signup') {
        await signUp(name, email, password);
      } else {
        await signIn(email, password);
      }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Unable to complete account access.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4" role="presentation">
      <button
        type="button"
        className="absolute inset-0 bg-black/55 backdrop-blur-sm cursor-default"
        aria-label="Close account dialog"
        onClick={closeAuthModal}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="auth-dialog-title"
        className="relative w-full max-w-md rounded-2xl border p-6 shadow-2xl"
        style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-default)' }}
      >
        <button
          type="button"
          onClick={closeAuthModal}
          aria-label="Close"
          className="absolute top-4 right-4 p-2 rounded-lg cursor-pointer"
          style={{ color: 'var(--text-secondary)' }}
        >
          <X className="w-5 h-5" aria-hidden="true" />
        </button>

        <div className="pr-10 space-y-2">
          <p className="text-xs font-semibold" style={{ color: 'var(--accent-primary)' }}>
            LOCAL-FIRST ACCOUNT
          </p>
          <h2 id="auth-dialog-title" className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>
            {authMode === 'signup' ? 'Create your learner profile' : 'Welcome back'}
          </h2>
          <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
            Save learning progress and accessibility preferences on this device.
          </p>
        </div>

        <div className="mt-5 grid grid-cols-2 rounded-lg p-1" style={{ backgroundColor: 'var(--bg-subtle)' }}>
          <button
            type="button"
            onClick={() => openAuthModal('signin')}
            className="min-h-[40px] rounded-md text-sm font-semibold cursor-pointer"
            style={{
              backgroundColor: authMode === 'signin' ? 'var(--bg-surface)' : 'transparent',
              color: authMode === 'signin' ? 'var(--text-primary)' : 'var(--text-secondary)',
            }}
          >
            Sign in
          </button>
          <button
            type="button"
            onClick={() => openAuthModal('signup')}
            className="min-h-[40px] rounded-md text-sm font-semibold cursor-pointer"
            style={{
              backgroundColor: authMode === 'signup' ? 'var(--bg-surface)' : 'transparent',
              color: authMode === 'signup' ? 'var(--text-primary)' : 'var(--text-secondary)',
            }}
          >
            Sign up
          </button>
        </div>

        <form onSubmit={submit} className="mt-5 space-y-4">
          {authMode === 'signup' && (
            <label className="block space-y-1.5">
              <span className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>Name</span>
              <div className="relative">
                <User className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-muted)' }} aria-hidden="true" />
                <input
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  autoComplete="name"
                  required
                  className="w-full min-h-[44px] rounded-lg border pl-10 pr-3 text-sm"
                  style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-default)', color: 'var(--text-primary)' }}
                />
              </div>
            </label>
          )}

          <label className="block space-y-1.5">
            <span className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>Email</span>
            <div className="relative">
              <Mail className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-muted)' }} aria-hidden="true" />
              <input
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                autoComplete="email"
                required
                className="w-full min-h-[44px] rounded-lg border pl-10 pr-3 text-sm"
                style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-default)', color: 'var(--text-primary)' }}
              />
            </div>
          </label>

          <label className="block space-y-1.5">
            <span className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>Password</span>
            <div className="relative">
              <LockKeyhole className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-muted)' }} aria-hidden="true" />
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                autoComplete={authMode === 'signup' ? 'new-password' : 'current-password'}
                minLength={8}
                required
                className="w-full min-h-[44px] rounded-lg border pl-10 pr-11 text-sm"
                style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-default)', color: 'var(--text-primary)' }}
              />
              <button
                type="button"
                onClick={() => setShowPassword((value) => !value)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-2 top-1/2 -translate-y-1/2 p-2 cursor-pointer"
                style={{ color: 'var(--text-secondary)' }}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </label>

          {error && (
            <p role="alert" className="text-sm font-medium" style={{ color: 'var(--accent-primary)' }}>
              {error}
            </p>
          )}

          <button type="submit" disabled={busy} className="btn-primary w-full min-h-[44px] rounded-lg font-semibold disabled:opacity-60">
            {busy ? 'Please wait…' : authMode === 'signup' ? 'Create account' : 'Sign in'}
          </button>
        </form>

        <p className="mt-4 text-xs leading-relaxed" style={{ color: 'var(--text-muted)' }}>
          This account is stored only in this browser. It is not a cloud account and does not upload medical information.
        </p>
      </div>
    </div>
  );
};
