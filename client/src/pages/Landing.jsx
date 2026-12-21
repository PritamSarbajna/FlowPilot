import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  Activity,
  ArrowRight,
  Check,
  Clock3,
  Code2,
  Crown,
  Globe,
  Layers,
  Link2,
  LogOut,
  Menu,
  ShieldCheck,
  Sparkles,
  X,
  Zap,
} from 'lucide-react';

import { useAuth } from '../context/AuthContext';
import LoginForm from '../components/auth/LoginForm';
import RegisterForm from '../components/auth/RegisterForm';
import AuditPreviewWidget from '../components/landing/AuditPreviewWidget';

const NAV_LINKS = [
  { label: 'Features', href: '#features' },
  { label: 'How it works', href: '#engine' },
  { label: 'Pricing', href: '#pricing' },
  { label: 'Account', href: '#auth' },
];

const FEATURES = [
  {
    icon: Layers,
    title: '6-Category SEO Scoring',
    description:
      'Every scan evaluates Metadata, Content, Indexability, Technical, Accessibility, and Enhancements into a transparent 0–100 score.',
    accent: 'text-violet-300 bg-violet-500/10 border-violet-400/20',
  },
  {
    icon: Link2,
    title: 'HTTP Resource Validation',
    description:
      'Checks sampled page links and images over HTTP to surface broken links, server errors, invalid media types, and missing alt attributes.',
    accent: 'text-cyan-300 bg-cyan-500/10 border-cyan-400/20',
  },
  {
    icon: Sparkles,
    title: 'AI-Powered Suggestions',
    description:
      'Turn saved audit reports into prioritized recommendations across SEO, Performance, Accessibility, and Content on Pro and Business plans.',
    accent: 'text-fuchsia-300 bg-fuchsia-500/10 border-fuchsia-400/20',
  },
  {
    icon: Code2,
    title: 'Schema & Social Diagnostics',
    description:
      'Validate JSON-LD structured data, canonical URLs, robots and noindex directives, mobile viewports, and Open Graph metadata.',
    accent: 'text-amber-300 bg-amber-500/10 border-amber-400/20',
  },
  {
    icon: Clock3,
    title: 'Scheduled Background Audits',
    description:
      'Monitor your sites automatically daily, hourly, or every 15 minutes with lock-protected execution and automatic retries.',
    accent: 'text-emerald-300 bg-emerald-500/10 border-emerald-400/20',
  },
  {
    icon: Globe,
    title: 'Multi-Website Workspace',
    description:
      'Organize all your domains in one dashboard, run on-demand scans anytime, and review full historical audit reports.',
    accent: 'text-blue-300 bg-blue-500/10 border-blue-400/20',
  },
];

const PIPELINE_STEPS = [
  {
    step: '01',
    title: 'Connect your website',
    description:
      'Create an account and add your domain. FlowPilot validates URL safety and schedules automated monitoring for your plan.',
  },
  {
    step: '02',
    title: 'Run deep HTML & HTTP audits',
    description:
      'Our crawler inspects titles, meta tags, heading structure, JSON-LD, indexability signals, and live link and image responses.',
  },
  {
    step: '03',
    title: 'Fix high-impact issues first',
    description:
      'Drill into Critical, Warning, and Info findings with clear recommendations and AI insights to lift search readiness.',
  },
];

const PLANS = [
  {
    id: 'free',
    name: 'Free',
    price: 0,
    description: 'Explore your SEO potential.',
    icon: Globe,
    cta: 'Start with Free',
    features: [
      '1 website',
      'Daily SEO audits',
      'Basic SEO reports',
      'Standard processing priority',
    ],
  },
  {
    id: 'pro',
    name: 'Pro',
    price: 499,
    description: 'For growing websites and teams.',
    icon: Zap,
    popular: true,
    cta: 'Get started with Pro',
    features: [
      'Up to 10 websites',
      'Hourly SEO audits',
      'AI-powered suggestions',
      'Advanced SEO insights',
      'Priority processing',
    ],
  },
  {
    id: 'business',
    name: 'Business',
    price: 1499,
    description: 'Maximum power for serious growth.',
    icon: Crown,
    cta: 'Choose Business',
    features: [
      'Unlimited websites',
      'Audits every 15 minutes',
      'AI-powered suggestions',
      'Advanced SEO insights',
      'Higher processing priority',
    ],
  },
];

export default function Landing() {
  const { user, loading, logout } = useAuth();

  const [activeTab, setActiveTab] = useState('login');
  const [prefillEmail, setPrefillEmail] = useState('');
  const [authNotice, setAuthNotice] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const authSectionRef = useRef(null);
  const loginEmailRef = useRef(null);
  const registerNameRef = useRef(null);
  const focusTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (focusTimerRef.current) {
        clearTimeout(focusTimerRef.current);
      }
    };
  }, []);

  const openAuthTab = (tab, shouldScroll = true) => {
    setActiveTab(tab);
    setMobileMenuOpen(false);

    if (tab === 'register') {
      setAuthNotice('');
    }

    if (shouldScroll) {
      authSectionRef.current?.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
      });
    }

    if (focusTimerRef.current) {
      clearTimeout(focusTimerRef.current);
    }

    focusTimerRef.current = setTimeout(() => {
      const target =
        tab === 'login' ? loginEmailRef.current : registerNameRef.current;
      target?.focus({ preventScroll: true });
    }, 320);
  };

  const handleRegisterSuccess = (_createdUser, registeredEmail) => {
    setPrefillEmail(registeredEmail || '');
    setAuthNotice('Account created! Sign in with your new credentials.');
    setActiveTab('login');
  };

  const userInitials =
    user?.name
      ?.split(' ')
      .map((part) => part[0])
      .join('')
      .slice(0, 2)
      .toUpperCase() || 'U';

  return (
    <div className="relative min-h-screen overflow-x-clip bg-[#080b14] text-white">
      {/* Background lighting & subtle grid */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="landing-grid absolute inset-0 opacity-40 [mask-image:radial-gradient(ellipse_at_50%_20%,black_20%,transparent_75%)]" />
        <div className="ambient ambient-one" />
        <div className="ambient ambient-two" />
      </div>

      {/* Sticky navigation */}
      <header className="sticky top-0 z-40 border-b border-white/[0.07] bg-[#080b14]/80 backdrop-blur-xl">
        <div className="mx-auto flex h-[76px] max-w-7xl items-center justify-between px-5 sm:px-8">
          <a
            href="#top"
            className="flex items-center gap-3 text-white transition hover:opacity-90"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-indigo-600 shadow-lg shadow-violet-500/25">
              <Activity size={21} className="text-white" />
            </div>
            <span className="text-xl font-bold tracking-tight">
              Flow<span className="text-violet-400">Pilot</span>
            </span>
          </a>

          <nav className="hidden items-center gap-8 md:flex" aria-label="Primary">
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="text-sm font-medium text-slate-400 transition hover:text-white"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="hidden items-center gap-3 md:flex">
            {loading ? (
              <div className="h-10 w-40 animate-pulse rounded-xl bg-white/[0.06]" />
            ) : user ? (
              <>
                <div className="flex items-center gap-2.5 rounded-xl border border-white/[0.08] bg-white/[0.03] px-3 py-1.5">
                  <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-violet-500/25 text-xs font-bold text-violet-200">
                    {userInitials}
                  </div>
                  <span className="max-w-32 truncate text-xs font-medium text-slate-200">
                    {user.name}
                  </span>
                </div>

                <Link
                  to="/dashboard"
                  className="inline-flex h-10 items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-4 text-sm font-semibold text-white shadow-lg shadow-violet-900/30 transition hover:brightness-110"
                >
                  Open Dashboard
                  <ArrowRight size={15} />
                </Link>

                <button
                  type="button"
                  onClick={logout}
                  className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-white/[0.08] px-3.5 text-xs font-medium text-slate-400 transition hover:border-white/20 hover:text-white"
                >
                  <LogOut size={14} />
                  Sign out
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => openAuthTab('login')}
                  className="h-10 rounded-xl border border-white/10 px-4 text-sm font-medium text-slate-200 transition hover:border-violet-400/35 hover:bg-white/[0.04] hover:text-white"
                >
                  Sign in
                </button>

                <button
                  type="button"
                  onClick={() => openAuthTab('register')}
                  className="inline-flex h-10 items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-4 text-sm font-semibold text-white shadow-lg shadow-violet-900/30 transition hover:brightness-110"
                >
                  Register
                  <ArrowRight size={15} />
                </button>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="rounded-xl border border-white/10 p-2.5 text-slate-300 transition hover:bg-white/5 md:hidden"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          >
            {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

        {/* Mobile navigation drawer */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden border-t border-white/[0.07] bg-[#0b0e19] md:hidden"
            >
              <div className="space-y-4 px-5 py-5">
                <div className="flex flex-col gap-2">
                  {NAV_LINKS.map((item) => (
                    <a
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileMenuOpen(false)}
                      className="rounded-xl px-3 py-2.5 text-sm font-medium text-slate-300 transition hover:bg-white/[0.04] hover:text-white"
                    >
                      {item.label}
                    </a>
                  ))}
                </div>

                <div className="h-px bg-white/[0.07]" />

                {user ? (
                  <div className="flex flex-col gap-2.5">
                    <Link
                      to="/dashboard"
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex h-11 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 text-sm font-semibold text-white"
                    >
                      Open Dashboard
                      <ArrowRight size={15} />
                    </Link>

                    <button
                      type="button"
                      onClick={() => {
                        setMobileMenuOpen(false);
                        logout();
                      }}
                      className="flex h-11 items-center justify-center gap-2 rounded-xl border border-white/10 text-sm font-medium text-slate-300"
                    >
                      <LogOut size={15} />
                      Sign out
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => openAuthTab('login')}
                      className="h-11 rounded-xl border border-white/10 text-sm font-medium text-slate-200"
                    >
                      Sign in
                    </button>
                    <button
                      type="button"
                      onClick={() => openAuthTab('register')}
                      className="h-11 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 text-sm font-semibold text-white"
                    >
                      Register
                    </button>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      <main id="top" className="relative z-10">
        {/* Hero section */}
        <section className="mx-auto max-w-7xl px-5 pb-16 pt-14 sm:px-8 sm:pt-20 lg:pb-24 lg:pt-24">
          <div className="grid items-center gap-12 lg:grid-cols-[1.06fr_0.94fr] lg:gap-14">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="mb-6 inline-flex items-center gap-2.5 rounded-full border border-violet-400/20 bg-violet-500/[0.08] px-3.5 py-1.5">
                <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
                <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-violet-200">
                  Website SEO Intelligence
                </span>
              </div>

              <h1 className="text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-6xl lg:leading-[1.08]">
                Understand your website.{' '}
                <span className="bg-gradient-to-r from-violet-300 via-indigo-300 to-cyan-300 bg-clip-text text-transparent">
                  Accelerate search growth.
                </span>
              </h1>

              <p className="mt-6 max-w-xl text-base leading-7 text-slate-400 sm:text-lg">
                FlowPilot scans your websites across six technical SEO categories,
                validates links and images over HTTP, inspects structured data,
                and delivers actionable AI recommendations in one workspace.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                {user ? (
                  <>
                    <Link
                      to="/dashboard"
                      className="inline-flex h-12 items-center gap-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-6 text-sm font-semibold text-white shadow-lg shadow-violet-900/30 transition hover:brightness-110"
                    >
                      Go to Dashboard
                      <ArrowRight size={17} />
                    </Link>

                    <Link
                      to="/websites"
                      className="inline-flex h-12 items-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-6 text-sm font-medium text-slate-200 transition hover:border-violet-400/35 hover:bg-white/[0.06]"
                    >
                      Manage websites
                    </Link>
                  </>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => openAuthTab('register')}
                      className="inline-flex h-12 items-center gap-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-6 text-sm font-semibold text-white shadow-lg shadow-violet-900/30 transition hover:brightness-110"
                    >
                      Create free account
                      <ArrowRight size={17} />
                    </button>

                    <button
                      type="button"
                      onClick={() => openAuthTab('login')}
                      className="inline-flex h-12 items-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-6 text-sm font-medium text-slate-200 transition hover:border-violet-400/35 hover:bg-white/[0.06]"
                    >
                      Sign in
                    </button>
                  </>
                )}
              </div>

              <div className="mt-9 flex flex-wrap gap-x-6 gap-y-3 border-t border-white/[0.07] pt-6 text-xs text-slate-400">
                <span className="flex items-center gap-2">
                  <Check size={14} className="text-emerald-400" />
                  Free plan · No card required
                </span>
                <span className="flex items-center gap-2">
                  <Check size={14} className="text-emerald-400" />
                  6-category SEO scoring
                </span>
                <span className="flex items-center gap-2">
                  <Check size={14} className="text-emerald-400" />
                  Scheduled background monitoring
                </span>
              </div>
            </motion.div>

            <AuditPreviewWidget />
          </div>
        </section>

        {/* Features grid */}
        <section
          id="features"
          className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:py-20"
        >
          <div className="mb-12 max-w-2xl">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-violet-300">
              Capabilities
            </p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Built to catch what hurts rankings before traffic drops.
            </h2>
            <p className="mt-3 text-sm leading-6 text-slate-400 sm:text-base">
              Every diagnostic inside FlowPilot gives your team clear evidence
              and practical next steps—without bloated dashboards.
            </p>
          </div>

          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <motion.div
                  key={feature.title}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ delay: index * 0.05, duration: 0.4 }}
                  className="group rounded-2xl border border-white/[0.07] bg-[#101422] p-6 transition hover:border-violet-400/30"
                >
                  <div
                    className={`mb-5 inline-flex h-11 w-11 items-center justify-center rounded-xl border ${feature.accent}`}
                  >
                    <Icon size={20} />
                  </div>
                  <h3 className="text-lg font-semibold text-white">
                    {feature.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-6 text-slate-400">
                    {feature.description}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </section>

        {/* How it works */}
        <section
          id="engine"
          className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:py-20"
        >
          <div className="rounded-3xl border border-white/[0.07] bg-gradient-to-b from-[#101422] to-[#0b0f1b] p-6 sm:p-10">
            <div className="mb-10 flex flex-col justify-between gap-4 md:flex-row md:items-end">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-cyan-300">
                  Audit pipeline
                </p>
                <h2 className="mt-3 text-3xl font-bold tracking-tight text-white">
                  From URL to actionable report in seconds.
                </h2>
              </div>

              {!user && (
                <button
                  type="button"
                  onClick={() => openAuthTab('register')}
                  className="inline-flex w-fit items-center gap-2 text-sm font-semibold text-violet-300 transition hover:text-violet-200"
                >
                  Start your first audit
                  <ArrowRight size={16} />
                </button>
              )}
            </div>

            <div className="grid gap-5 md:grid-cols-3">
              {PIPELINE_STEPS.map((item) => (
                <div
                  key={item.step}
                  className="rounded-2xl border border-white/[0.07] bg-[#080b14]/70 p-6"
                >
                  <span className="inline-block rounded-lg border border-violet-400/20 bg-violet-500/10 px-2.5 py-1 font-mono text-xs font-semibold text-violet-300">
                    STEP {item.step}
                  </span>
                  <h3 className="mt-4 text-lg font-semibold text-white">
                    {item.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-6 text-slate-400">
                    {item.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Pricing */}
        <section
          id="pricing"
          className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:py-20"
        >
          <div className="mb-12 flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-violet-300">
                Plans &amp; pricing
              </p>
              <h2 className="mt-3 text-3xl font-bold tracking-tight text-white sm:text-4xl">
                Start free. Scale when you need faster audits.
              </h2>
            </div>
            <p className="text-xs text-slate-500">
              All prices in INR · Billed monthly · Powered by Razorpay
            </p>
          </div>

          <div className="grid gap-5 lg:grid-cols-3">
            {PLANS.map((plan) => {
              const Icon = plan.icon;
              return (
                <div
                  key={plan.id}
                  className={`relative flex flex-col rounded-2xl border p-6 transition hover:-translate-y-1 ${
                    plan.popular
                      ? 'border-violet-500/40 bg-gradient-to-b from-violet-500/[0.10] to-[#101422] shadow-xl shadow-violet-950/25'
                      : 'border-white/[0.07] bg-[#101422]'
                  }`}
                >
                  {plan.popular && (
                    <span className="absolute right-4 top-4 rounded-full bg-violet-500/15 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-violet-300">
                      Most popular
                    </span>
                  )}

                  <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-xl border border-white/[0.07] bg-white/[0.04] text-violet-300">
                    <Icon size={21} />
                  </div>

                  <h3 className="text-xl font-bold text-white">{plan.name}</h3>
                  <p className="mt-2 text-sm text-slate-400">
                    {plan.description}
                  </p>

                  <div className="mt-5 flex items-baseline gap-1">
                    <span className="text-4xl font-bold tracking-tight text-white">
                      ₹{plan.price.toLocaleString('en-IN')}
                    </span>
                    <span className="text-sm text-slate-500">/ month</span>
                  </div>

                  <div className="my-6 h-px bg-white/[0.07]" />

                  <ul className="flex-1 space-y-3.5">
                    {plan.features.map((feature) => (
                      <li
                        key={feature}
                        className="flex items-start gap-3 text-sm text-slate-300"
                      >
                        <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-400/10 text-emerald-300">
                          <Check size={12} />
                        </span>
                        {feature}
                      </li>
                    ))}
                  </ul>

                  {user ? (
                    <Link
                      to="/billing"
                      className={`mt-8 flex h-12 w-full items-center justify-center gap-2 rounded-xl text-sm font-semibold transition ${
                        plan.popular
                          ? 'bg-violet-600 text-white hover:bg-violet-500'
                          : 'border border-white/10 bg-white/[0.04] text-white hover:border-violet-400/35 hover:bg-white/[0.08]'
                      }`}
                    >
                      Manage in Billing
                      <ArrowRight size={15} />
                    </Link>
                  ) : (
                    <button
                      type="button"
                      onClick={() => openAuthTab('register')}
                      className={`mt-8 flex h-12 w-full items-center justify-center gap-2 rounded-xl text-sm font-semibold transition ${
                        plan.popular
                          ? 'bg-gradient-to-r from-violet-600 to-indigo-600 text-white shadow-lg shadow-violet-900/30 hover:brightness-110'
                          : 'border border-white/10 bg-white/[0.04] text-white hover:border-violet-400/35 hover:bg-white/[0.08]'
                      }`}
                    >
                      {plan.cta}
                      <ArrowRight size={15} />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* Integrated Login & Register hub */}
        <section
          id="auth"
          ref={authSectionRef}
          className="mx-auto max-w-7xl px-5 pb-20 pt-10 sm:px-8 lg:pb-28"
        >
          <div className="auth-card relative overflow-hidden rounded-3xl p-6 sm:p-10 lg:p-12">
            <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-violet-600/15 blur-[90px]" />

            <div className="relative grid items-center gap-10 lg:grid-cols-[1fr_460px] lg:gap-12">
              {/* Context panel */}
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-violet-300">
                  Workspace access
                </p>

                <h2 className="mt-3 text-3xl font-bold tracking-tight text-white sm:text-4xl">
                  {user
                    ? `Welcome back, ${user.name}.`
                    : activeTab === 'login'
                      ? 'Sign in to your FlowPilot workspace.'
                      : 'Create your free FlowPilot account.'}
                </h2>

                <p className="mt-4 max-w-lg text-sm leading-6 text-slate-400 sm:text-base">
                  {user
                    ? 'Your session is active. Jump back into your websites, audit reports, and subscription settings.'
                    : activeTab === 'login'
                      ? 'Access your monitored websites, review historical SEO reports, and launch new audits right away.'
                      : 'Set up your workspace in under a minute. Start with a free daily SEO audit and upgrade anytime.'}
                </p>

                <div className="mt-8 space-y-3.5 text-sm text-slate-300">
                  <div className="flex items-center gap-3">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-violet-500/15 text-violet-300">
                      <ShieldCheck size={16} />
                    </span>
                    Encrypted HttpOnly session cookies &amp; CSRF origin protection
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-300">
                      <Activity size={16} />
                    </span>
                    Instant access to on-demand SEO scans &amp; category scorecards
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-cyan-500/15 text-cyan-300">
                      <Sparkles size={16} />
                    </span>
                    Upgrade seamlessly inside your workspace whenever you grow
                  </div>
                </div>

                {!user && (
                  <div className="mt-8 flex flex-wrap items-center gap-3 border-t border-white/[0.07] pt-6 text-xs text-slate-400">
                    <span>Prefer a dedicated view?</span>
                    <Link
                      to="/login"
                      className="rounded-lg border border-white/10 bg-white/[0.03] px-3 py-1.5 font-medium text-slate-200 transition hover:border-violet-400/35 hover:text-white"
                    >
                      Open Login page
                    </Link>
                    <Link
                      to="/register"
                      className="rounded-lg border border-white/10 bg-white/[0.03] px-3 py-1.5 font-medium text-slate-200 transition hover:border-violet-400/35 hover:text-white"
                    >
                      Open Register page
                    </Link>
                  </div>
                )}
              </div>

              {/* Interactive Auth Card */}
              <div className="rounded-2xl border border-white/[0.09] bg-[#0b0e19]/90 p-6 shadow-2xl sm:p-8">
                {loading ? (
                  <div className="space-y-4 py-12 text-center">
                    <div className="mx-auto h-9 w-9 animate-spin rounded-full border-2 border-violet-500 border-t-transparent" />
                    <p className="text-sm text-slate-400">Checking session...</p>
                  </div>
                ) : user ? (
                  <div className="space-y-6 py-2">
                    <div className="flex items-center gap-4 rounded-2xl border border-white/[0.07] bg-white/[0.03] p-4">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-violet-400/30 bg-gradient-to-br from-violet-500/30 to-indigo-500/30 text-sm font-bold text-violet-200">
                        {userInitials}
                      </div>
                      <div className="min-w-0">
                        <p className="truncate font-semibold text-white">
                          {user.name}
                        </p>
                        <p className="truncate text-xs text-slate-400">
                          {user.email}
                        </p>
                      </div>
                    </div>

                    <div className="space-y-3">
                      <Link
                        to="/dashboard"
                        className="auth-submit text-sm"
                      >
                        Go to Dashboard
                        <ArrowRight size={17} />
                      </Link>

                      <button
                        type="button"
                        onClick={logout}
                        className="flex h-12 w-full items-center justify-center gap-2 rounded-xl border border-white/10 text-sm font-medium text-slate-300 transition hover:bg-white/[0.04] hover:text-white"
                      >
                        <LogOut size={16} />
                        Sign out of this account
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <div
                      role="tablist"
                      aria-label="Account authentication"
                      className="mb-7 grid grid-cols-2 rounded-xl border border-white/[0.08] bg-white/[0.03] p-1"
                    >
                      <button
                        type="button"
                        role="tab"
                        aria-selected={activeTab === 'login'}
                        onClick={() => openAuthTab('login', false)}
                        className={`relative h-10 rounded-lg text-sm font-semibold transition ${
                          activeTab === 'login'
                            ? 'text-white'
                            : 'text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        {activeTab === 'login' && (
                          <motion.span
                            layoutId="landing-auth-tab"
                            transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                            className="absolute inset-0 rounded-lg bg-gradient-to-r from-violet-600 to-indigo-600 shadow-md shadow-violet-900/30"
                          />
                        )}
                        <span className="relative z-10">Sign in</span>
                      </button>

                      <button
                        type="button"
                        role="tab"
                        aria-selected={activeTab === 'register'}
                        onClick={() => openAuthTab('register', false)}
                        className={`relative h-10 rounded-lg text-sm font-semibold transition ${
                          activeTab === 'register'
                            ? 'text-white'
                            : 'text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        {activeTab === 'register' && (
                          <motion.span
                            layoutId="landing-auth-tab"
                            transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                            className="absolute inset-0 rounded-lg bg-gradient-to-r from-violet-600 to-indigo-600 shadow-md shadow-violet-900/30"
                          />
                        )}
                        <span className="relative z-10">Create account</span>
                      </button>
                    </div>

                    <AnimatePresence mode="wait">
                      {activeTab === 'login' ? (
                        <motion.div
                          key={`login-${prefillEmail}`}
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -8 }}
                          transition={{ duration: 0.2 }}
                        >
                          <LoginForm
                            initialEmail={prefillEmail}
                            successMessage={authNotice}
                            onSwitchToRegister={() => openAuthTab('register', false)}
                            emailInputRef={loginEmailRef}
                          />
                        </motion.div>
                      ) : (
                        <motion.div
                          key="register"
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -8 }}
                          transition={{ duration: 0.2 }}
                        >
                          <RegisterForm
                            onSuccess={handleRegisterSuccess}
                            onSwitchToLogin={() => openAuthTab('login', false)}
                            nameInputRef={registerNameRef}
                          />
                        </motion.div>
                      )}
                    </AnimatePresence>

                    <div className="mt-6 flex items-center justify-center gap-2 border-t border-white/[0.06] pt-5 text-xs text-slate-500">
                      <ShieldCheck size={14} />
                      Secure, encrypted authentication
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="relative z-10 border-t border-white/[0.07] bg-[#070a12]">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-5 px-5 py-8 text-xs text-slate-500 sm:flex-row sm:px-8">
          <div className="flex items-center gap-2.5 text-slate-300">
            <Activity size={16} className="text-violet-400" />
            <span className="font-semibold">FlowPilot</span>
            <span className="text-slate-600">·</span>
            <span className="text-slate-500">© 2026 All rights reserved.</span>
          </div>

          <div className="flex flex-wrap items-center gap-5">
            <a href="#features" className="transition hover:text-white">
              Features
            </a>
            <a href="#pricing" className="transition hover:text-white">
              Pricing
            </a>
            <Link to="/login" className="transition hover:text-white">
              Sign in
            </Link>
            <Link to="/register" className="transition hover:text-white">
              Register
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
