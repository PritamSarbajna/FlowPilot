import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, CheckCircle2, Mail } from 'lucide-react';

import api from '../api/axios';
import AuthLayout from '../components/AuthLayout';
import { EASE_OUT } from '../utils/motion';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submittedMessage, setSubmittedMessage] = useState('');

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setSubmittedMessage('');
    setSubmitting(true);

    try {
      const response = await api.post('/auth/forgot-password', { email });

      setSubmittedMessage(
        response.data.message ||
          'If the account exists, password reset instructions will be provided.'
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Unable to submit password reset request. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout
      title="Forgot your password?"
      subtitle="Enter your email address to request a single-use reset token."
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        <AnimatePresence>
          {submittedMessage && (
            <motion.div
              initial={{ opacity: 0, y: -10, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.96 }}
              transition={{ duration: 0.28, ease: EASE_OUT }}
              className="space-y-2 rounded-xl border border-emerald-500/25 bg-emerald-500/[0.08] px-3.5 py-3 text-xs leading-5 text-emerald-300"
              role="status"
            >
              <div className="flex items-start gap-2.5">
                <CheckCircle2 size={16} className="mt-0.5 shrink-0" />
                <span>{submittedMessage}</span>
              </div>
              <p className="pl-6 text-[11px] text-emerald-200/80">
                In development mode, the 64-character token is logged to the API server console.
              </p>
              <div className="pl-6 pt-1">
                <Link
                  to="/reset-password"
                  className="inline-flex items-center gap-1 font-semibold text-white underline underline-offset-4 hover:text-[#ffc06a]"
                >
                  Enter reset token <ArrowRight size={13} />
                </Link>
              </div>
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
          transition={{ delay: 0.18, duration: 0.4, ease: EASE_OUT }}
          whileHover={{ scale: 1.02, y: -1 }}
          whileTap={{ scale: 0.97 }}
          disabled={submitting}
          className="auth-submit group"
          type="submit"
        >
          {submitting ? (
            <span className="flex items-center gap-2">
              <span className="loading-spinner" />
              Requesting token...
            </span>
          ) : (
            <>
              Send reset instructions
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
          to="/login"
          className="font-medium text-[#7fabff] transition hover:text-[#ffc06a]"
        >
          Back to sign in
        </Link>

        <Link
          to="/reset-password"
          className="font-medium text-slate-300 transition hover:text-white"
        >
          Already have a token?
        </Link>
      </div>
    </AuthLayout>
  );
}
