
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { User, Mail, Lock, ArrowRight, Eye, EyeOff } from 'lucide-react';

import AuthLayout from '../components/AuthLayout';
import { useAuth } from '../context/AuthContext';

export default function Register() {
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
    setForm(previous => ({
      ...previous,
      [field]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await register(form);
      navigate('/login', {
        replace: true,
        state: { message: 'Account created! Please sign in.' },
      });
    } catch (err) {
      setError(
        err.response?.data?.message || 'Registration failed. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Create your account"
      subtitle="Start understanding and improving your website."
    >
      <form onSubmit={handleSubmit} className="space-y-5">

        <div>
          <label className="auth-label">Full name</label>
          <div className="auth-input-wrapper">
            <User size={18} />
            <input
              value={form.name}
              onChange={e => updateField('name', e.target.value)}
              placeholder="Your name"
              autoComplete="name"
              minLength={2}
              maxLength={80}
              required
            />
          </div>
        </div>

        <div>
          <label className="auth-label">Email address</label>
          <div className="auth-input-wrapper">
            <Mail size={18} />
            <input
              type="email"
              value={form.email}
              onChange={e => updateField('email', e.target.value)}
              placeholder="you@example.com"
              autoComplete="email"
              required
            />
          </div>
        </div>

        <div>
          <label className="auth-label">Password</label>
          <div className="auth-input-wrapper">
            <Lock size={18} />
            <input
              type={showPassword ? 'text' : 'password'}
              value={form.password}
              onChange={e => updateField('password', e.target.value)}
              placeholder="Minimum 8 characters"
              autoComplete="new-password"
              minLength={8}
              maxLength={128}
              required
            />

            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="text-slate-400 hover:text-white"
              aria-label="Toggle password visibility"
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
        </div>

        {error && (
          <motion.div
            initial={{ opacity: 0, y: -5 }}
            animate={{ opacity: 1, y: 0 }}
            className="auth-error"
            role="alert"
          >
            {error}
          </motion.div>
        )}

        <motion.button
          whileHover={{ scale: 1.015 }}
          whileTap={{ scale: 0.98 }}
          disabled={loading}
          className="auth-submit"
          type="submit"
        >
          {loading ? (
            <span className="flex items-center gap-2">
              <span className="loading-spinner" />
              Creating account...
            </span>
          ) : (
            <>
              Create account <ArrowRight size={18} />
            </>
          )}
        </motion.button>

      </form>

      <p className="text-center text-sm text-slate-400 mt-7">
        Already have an account?{' '}
        <Link to="/login" className="text-violet-400 hover:text-violet-300 font-medium">
          Sign in
        </Link>
      </p>
    </AuthLayout>
  );
}
