import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, CheckCircle2, Eye, EyeOff, Lock, Mail } from 'lucide-react';

import { useAuth } from '../../context/AuthContext';
import { EASE_OUT, SPRING_SNAPPY } from '../../utils/motion';

export default function LoginForm({
  initialEmail = '',
  successMessage = '',
  onSuccess,
  onSwitchToRegister,
  emailInputRef,
}) {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState(initialEmail);
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const user = await login({ email, password });

      if (onSuccess) {
        onSuccess(user);
      } else {
        navigate('/dashboard', { replace: true });
      }
    } catch (err) {
      setError(
        err.response?.data?.message || 'Unable to sign in. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <form onSubmit={handleSubmit} className="space-y-5">
        <AnimatePresence>
          {successMessage && (
            <motion.div
              initial={{ opacity: 0, y: -10, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.96 }}
              transition={{ duration: 0.28, ease: EASE_OUT }}
              className="flex items-start gap-2.5 rounded-xl border border-emerald-500/25 bg-emerald-500/[0.08] px-3.5 py-3 text-xs leading-5 text-emerald-300"
              role="status"
            >
              <CheckCircle2 size={16} className="mt-0.5 shrink-0" />
              <span>{successMessage}</span>
            </motion.div>
          )}
        </AnimatePresence>

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.08, duration: 0.42, ease: EASE_OUT }}
        >
          <label className="auth-label">Email address</label>

          <div className="auth-input-wrapper">
            <Mail size={18} className="shrink-0" />
            <input
              ref={emailInputRef}
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              autoComplete="email"
              maxLength={254}
              required
            />
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.16, duration: 0.42, ease: EASE_OUT }}
        >
          <div className="mb-2 flex justify-between">
            <label className="auth-label mb-0">Password</label>
            <Link
              to="/forgot-password"
              className="text-xs text-[#7fabff] transition hover:text-[#ffc06a]"
            >
              Forgot password?
            </Link>
          </div>

          <div className="auth-input-wrapper">
            <Lock size={18} className="shrink-0" />

            <input
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              autoComplete="current-password"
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
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={showPassword ? 'hide' : 'show'}
                  initial={{ opacity: 0, scale: 0.7 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.7 }}
                  transition={{ duration: 0.14 }}
                  className="inline-flex"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </motion.span>
              </AnimatePresence>
            </motion.button>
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
          transition={{ delay: 0.24, duration: 0.4, ease: EASE_OUT }}
          whileHover={{ scale: 1.02, y: -1 }}
          whileTap={{ scale: 0.97 }}
          disabled={loading}
          className="auth-submit group"
          type="submit"
        >
          {loading ? (
            <span className="flex items-center gap-2">
              <span className="loading-spinner" />
              Signing in...
            </span>
          ) : (
            <>
              Sign in{' '}
              <ArrowRight
                size={18}
                className="transition-transform group-hover:translate-x-1"
              />
            </>
          )}
        </motion.button>
      </form>

      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.34, ...SPRING_SNAPPY }}
        className="mt-7 text-center text-sm text-[#8b93a3]"
      >
        Don&apos;t have an account?{' '}
        {onSwitchToRegister ? (
          <button
            type="button"
            onClick={onSwitchToRegister}
            className="font-medium text-[#7fabff] transition hover:text-[#ffc06a]"
          >
            Create account
          </button>
        ) : (
          <Link
            to="/register"
            className="font-medium text-[#7fabff] transition hover:text-[#ffc06a]"
          >
            Create account
          </Link>
        )}
      </motion.p>
    </>
  );
}
