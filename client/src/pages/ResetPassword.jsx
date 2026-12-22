import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, Eye, EyeOff, KeyRound, Lock } from 'lucide-react';

import api from '../api/axios';
import AuthLayout from '../components/AuthLayout';
import { EASE_OUT } from '../utils/motion';

export default function ResetPassword() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [token, setToken] = useState(searchParams.get('token') || '');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    const trimmedToken = token.trim();

    if (trimmedToken.length !== 64) {
      setError('Reset token must be 64 characters long.');
      return;
    }

    if (password.length < 8) {
      setError('New password must be at least 8 characters long.');
      return;
    }

    if (password !== confirmPassword) {
      setError('New password and confirmation do not match.');
      return;
    }

    try {
      setSubmitting(true);

      const response = await api.post('/auth/reset-password', {
        token: trimmedToken,
        password,
      });

      navigate('/login', {
        replace: true,
        state: {
          message:
            response.data.message ||
            'Password reset successfully. Please sign in again.',
        },
      });
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Reset token is invalid or expired. Please request a new one.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const passwordReady = password.length >= 8;

  return (
    <AuthLayout
      title="Set a new password"
      subtitle="Enter your single-use 64-character token and choose a new password."
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.06, duration: 0.42, ease: EASE_OUT }}
        >
          <label className="auth-label">Reset token</label>
          <div className="auth-input-wrapper">
            <KeyRound size={18} className="shrink-0" />
            <input
              type="text"
              value={token}
              onChange={(e) => setToken(e.target.value)}
              placeholder="Paste 64-character reset token"
              className="font-mono text-xs"
              required
            />
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.14, duration: 0.42, ease: EASE_OUT }}
        >
          <div className="mb-2 flex items-center justify-between">
            <label className="auth-label mb-0">New password</label>
            <span
              className={`text-xs transition-colors ${
                password.length === 0
                  ? 'text-[#8b93a3]'
                  : passwordReady
                    ? 'text-emerald-400'
                    : 'text-[#ffc06a]'
              }`}
            >
              {password.length === 0
                ? 'Min 8 characters'
                : passwordReady
                  ? 'Length valid'
                  : `${8 - password.length} more needed`}
            </span>
          </div>

          <div className="auth-input-wrapper">
            <Lock size={18} className="shrink-0" />
            <input
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimum 8 characters"
              autoComplete="new-password"
              minLength={8}
              maxLength={128}
              required
            />

            <motion.button
              type="button"
              whileTap={{ scale: 0.84 }}
              onClick={() => setShowPassword((prev) => !prev)}
              className="shrink-0 text-slate-400 transition hover:text-white"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </motion.button>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.42, ease: EASE_OUT }}
        >
          <label className="auth-label">Confirm new password</label>
          <div className="auth-input-wrapper">
            <Lock size={18} className="shrink-0" />
            <input
              type={showPassword ? 'text' : 'password'}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Re-enter new password"
              autoComplete="new-password"
              minLength={8}
              maxLength={128}
              required
            />
          </div>
        </motion.div>

        <AnimatePresence>
          {error && (
            <motion.div
              initial={{ opacity: 0, height: 0, x: -6 }}
              animate={{ opacity: 1, height: 'auto', x: [0, -5, 5, -3, 0] }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.3 }}
              className="auth-error"
              role="alert"
            >
              {error}
            </motion.div>
          )}
        </AnimatePresence>

        <motion.button
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.26, duration: 0.4, ease: EASE_OUT }}
          whileHover={{ scale: 1.02, y: -1 }}
          whileTap={{ scale: 0.97 }}
          disabled={submitting}
          className="auth-submit group"
          type="submit"
        >
          {submitting ? (
            <span className="flex items-center gap-2">
              <span className="loading-spinner" />
              Updating password...
            </span>
          ) : (
            <>
              Reset password
              <ArrowRight
                size={18}
                className="transition-transform group-hover:translate-x-1"
              />
            </>
          )}
        </motion.button>
      </form>

      <div className="mt-7 flex flex-wrap items-center justify-between gap-2 text-xs text-[#8b93a3]">
        <Link
          to="/forgot-password"
          className="font-medium text-[#7fabff] transition hover:text-[#ffc06a]"
        >
          Request another token
        </Link>

        <Link
          to="/login"
          className="font-medium text-slate-300 transition hover:text-white"
        >
          Back to sign in
        </Link>
      </div>
    </AuthLayout>
  );
}
