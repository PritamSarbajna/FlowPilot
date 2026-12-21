import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, Eye, EyeOff, Lock, Mail, User } from 'lucide-react';

import { useAuth } from '../../context/AuthContext';
import { EASE_OUT } from '../../utils/motion';

export default function RegisterForm({
  onSuccess,
  onSwitchToLogin,
  nameInputRef,
}) {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
  });

  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const updateField = (field, value) => {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const createdUser = await register(form);

      if (onSuccess) {
        onSuccess(createdUser, form.email.trim().toLowerCase());
      } else {
        navigate('/login', {
          replace: true,
          state: { message: 'Account created! Please sign in.' },
        });
      }
    } catch (err) {
      setError(
        err.response?.data?.message || 'Registration failed. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  const passwordReady = form.password.length >= 8;

  return (
    <>
      <form onSubmit={handleSubmit} className="space-y-5">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.06, duration: 0.4, ease: EASE_OUT }}
        >
          <label className="auth-label">Full name</label>
          <div className="auth-input-wrapper">
            <User size={18} className="shrink-0" />
            <input
              ref={nameInputRef}
              value={form.name}
              onChange={(e) => updateField('name', e.target.value)}
              placeholder="Your name"
              autoComplete="name"
              minLength={2}
              maxLength={80}
              required
            />
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.14, duration: 0.4, ease: EASE_OUT }}
        >
          <label className="auth-label">Email address</label>
          <div className="auth-input-wrapper">
            <Mail size={18} className="shrink-0" />
            <input
              type="email"
              value={form.email}
              onChange={(e) => updateField('email', e.target.value)}
              placeholder="you@example.com"
              autoComplete="email"
              maxLength={254}
              required
            />
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.22, duration: 0.4, ease: EASE_OUT }}
        >
          <div className="mb-2 flex items-center justify-between">
            <label className="auth-label mb-0">Password</label>
            <AnimatePresence mode="wait">
              <motion.span
                key={
                  form.password.length === 0
                    ? 'empty'
                    : passwordReady
                      ? 'valid'
                      : 'short'
                }
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 4 }}
                transition={{ duration: 0.16 }}
                className={`text-xs transition-colors ${
                  form.password.length === 0
                    ? 'text-[#8b93a3]'
                    : passwordReady
                      ? 'text-emerald-400'
                      : 'text-[#ffc06a]'
                }`}
              >
                {form.password.length === 0
                  ? 'Min 8 characters'
                  : passwordReady
                    ? 'Length valid'
                    : `${8 - form.password.length} more needed`}
              </motion.span>
            </AnimatePresence>
          </div>

          <div className="auth-input-wrapper">
            <Lock size={18} className="shrink-0" />
            <input
              type={showPassword ? 'text' : 'password'}
              value={form.password}
              onChange={(e) => updateField('password', e.target.value)}
              placeholder="Minimum 8 characters"
              autoComplete="new-password"
              minLength={8}
              maxLength={128}
              required
            />

            <motion.button
              type="button"
              whileTap={{ scale: 0.85 }}
              onClick={() => setShowPassword((prev) => !prev)}
              className="shrink-0 text-slate-400 transition hover:text-white"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={showPassword ? 'hide' : 'show'}
                  initial={{ opacity: 0, scale: 0.75 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.75 }}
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
              animate={{ opacity: 1, height: 'auto', x: [0, -4, 4, -2, 0] }}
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
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.38, ease: EASE_OUT }}
          whileHover={{ scale: 1.015, y: -1 }}
          whileTap={{ scale: 0.98 }}
          disabled={loading}
          className="auth-submit group"
          type="submit"
        >
          {loading ? (
            <span className="flex items-center gap-2">
              <span className="loading-spinner" />
              Creating account...
            </span>
          ) : (
            <>
              Create account{' '}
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
        transition={{ delay: 0.38 }}
        className="mt-7 text-center text-sm text-[#8b93a3]"
      >
        Already have an account?{' '}
        {onSwitchToLogin ? (
          <button
            type="button"
            onClick={onSwitchToLogin}
            className="font-medium text-[#7fabff] transition hover:text-[#ffc06a]"
          >
            Sign in
          </button>
        ) : (
          <Link
            to="/login"
            className="font-medium text-[#7fabff] transition hover:text-[#ffc06a]"
          >
            Sign in
          </Link>
        )}
      </motion.p>
    </>
  );
}
