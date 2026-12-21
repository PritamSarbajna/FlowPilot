import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { MotionConfig, motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { Activity, ArrowRight, Check, LogOut, Menu, X } from 'lucide-react';

import { useAuth } from '../context/AuthContext';
import AuditPreviewWidget from '../components/landing/AuditPreviewWidget';
import { AuditTabs, Flare, FX_CSS, Horizon, VisualCards } from '../components/landing/Effects.jsx';
import { trackPointer } from '../utils/spotlight';

const NAV = [
  ['Features', '#features'],
  ['How it works', '#engine'],
  ['Pricing', '#pricing'],
];

const STEPS = [
  ['Add your website', 'Create an account and add your domain. FlowPilot checks the URL is safe and sets up monitoring for your plan.'],
  ['Run the audit', 'The crawler reads titles, meta tags, headings, JSON-LD and indexability signals, then tests links and images.'],
  ['Fix what matters first', 'Work through Critical, Warning and Info findings, each with a clear recommendation.'],
];

const PLANS = [
  { name: 'Free', price: 0, note: 'See where your site stands.', cta: 'Start with Free', features: ['1 website', 'Daily SEO audits', 'Basic SEO reports', 'Standard priority'] },
  { name: 'Pro', price: 499, note: 'For growing websites and teams.', cta: 'Get started with Pro', popular: true, features: ['Up to 10 websites', 'Hourly SEO audits', 'AI-powered suggestions', 'Advanced SEO insights', 'Priority processing'] },
  { name: 'Business', price: 1499, note: 'For agencies and large portfolios.', cta: 'Choose Business', features: ['Unlimited websites', 'Audits every 15 minutes', 'AI-powered suggestions', 'Advanced SEO insights', 'Higher priority'] },
];

const STATEMENT =
  'Most ranking problems are quiet ones: a missing title, a dead link, a stray noindex tag. FlowPilot finds them on a schedule and tells you what to fix first.';

const PRIMARY = 'rim inline-flex h-11 items-center justify-center gap-2 rounded-xl px-5 text-sm font-semibold text-white transition hover:brightness-125';
const GHOST = 'inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-white/15 px-5 text-sm font-medium text-slate-200 transition hover:border-white/30 hover:bg-white/5';
const CARD = 'rounded-2xl border border-white/[0.08] bg-gradient-to-b from-[#0d1017] to-[#06070a]';
const WRAP = 'mx-auto max-w-6xl px-5 sm:px-8';

function Heading({ title, text }) {
  return (
    <div className="mb-12 flex flex-col justify-between gap-4 border-b border-white/10 pb-6 md:flex-row md:items-end">
      <h2 className="max-w-xl text-3xl font-medium tracking-[-0.03em] sm:text-5xl">{title}</h2>
      <p className="max-w-xs text-sm leading-6 text-[#8b93a3]">{text}</p>
    </div>
  );
}

function Word({ children, progress, range }) {
  const opacity = useTransform(progress, range, [0.18, 1]);
  return <motion.span style={{ opacity }}>{children} </motion.span>;
}

function Statement() {
  const ref = useRef(null);
  const still = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.85', 'end 0.45'] });
  const words = STATEMENT.split(' ');
  return (
    <p ref={ref} className={`${WRAP} py-24 text-2xl font-medium leading-snug tracking-[-0.02em] sm:py-32 sm:text-4xl`}>
      {still
        ? STATEMENT
        : words.map((w, i) => (
            <Word key={i} progress={scrollYProgress} range={[i / words.length, (i + 1) / words.length]}>
              {w}
            </Word>
          ))}
    </p>
  );
}

const HEADLINE = 'Find what’s holding your site back in search';
const CHECKS = ['Title tags', 'Meta descriptions', 'Headings', 'Canonical URLs', 'JSON-LD', 'Open Graph', 'Broken links', 'Alt text', 'Robots rules', 'Mobile viewport'];

// Preview starts tilted back and flattens as you scroll
function TiltFrame({ children }) {
  const still = useReducedMotion();
  const { scrollY } = useScroll();
  const rotateX = useTransform(scrollY, [0, 450], [22, 0]);
  const scale = useTransform(scrollY, [0, 450], [0.92, 1]);
  return (
    <div className="relative -mt-4 [perspective:1200px] sm:-mt-6">
      <motion.div
        style={still ? undefined : { rotateX, scale }}
        className="mx-auto max-w-3xl rounded-3xl border border-white/10 bg-white/[0.04] p-2 text-left shadow-[0_40px_120px_-30px_rgba(47,123,255,0.45)] backdrop-blur-md sm:p-3"
      >
        {children}
      </motion.div>
    </div>
  );
}

export default function Landing() {
  const { user, loading, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);

  const accountActions = loading ? (
    <div className="h-10 w-32 animate-pulse rounded-lg bg-white/5" />
  ) : user ? (
    <>
      <Link to="/dashboard" className={PRIMARY}>Open dashboard</Link>
      <button type="button" onClick={logout} className={GHOST} aria-label="Sign out">
        <LogOut size={15} />
      </button>
    </>
  ) : (
    <>
      <Link to="/login" className={GHOST}>Sign in</Link>
      <Link to="/register" className={PRIMARY}>Get started</Link>
    </>
  );

  return (
    <MotionConfig reducedMotion="user">
      <div className="landing relative min-h-screen overflow-x-clip bg-black text-[#f2f4f8]">
        <style>{FX_CSS}</style>
        <style>{`
          .horizon { animation: breathe 7s ease-in-out infinite; }
          @keyframes breathe { 50% { filter: brightness(1.6); } }
          .marquee { animation: slide 32s linear infinite; }
          @keyframes slide { to { transform: translateX(-50%); } }
          @media (prefers-reduced-motion: reduce) { .horizon, .marquee { animation: none; } }
        `}</style>

        <header className="sticky top-0 z-40 border-b border-white/[0.06] bg-black/40 backdrop-blur-xl">
          <div className={`${WRAP} flex h-[72px] items-center justify-between`}>
            <a href="#top" className="flex items-center gap-2 text-lg font-semibold tracking-tight">
              <Activity size={20} className="text-[#4d8dff]" /> FlowPilot
            </a>
            <nav aria-label="Primary" className="hidden gap-1 rounded-xl border border-white/10 bg-white/[0.04] p-1 md:flex">
              {NAV.map(([label, href]) => (
                <a key={href} href={href} className="rounded-lg px-4 py-1.5 text-sm text-slate-300 transition hover:bg-white/10 hover:text-white">
                  {label}
                </a>
              ))}
            </nav>
            <div className="hidden gap-2 md:flex">{accountActions}</div>
            <button type="button" onClick={() => setMenuOpen((v) => !v)} aria-label={menuOpen ? 'Close menu' : 'Open menu'} className="p-2 md:hidden">
              {menuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
          {menuOpen && (
            <div className="space-y-1 border-t border-white/10 bg-black px-5 py-4 md:hidden">
              {NAV.map(([label, href]) => (
                <a key={href} href={href} onClick={() => setMenuOpen(false)} className="block py-2 text-slate-300">
                  {label}
                </a>
              ))}
              <div className="flex flex-wrap gap-2 pt-3">{accountActions}</div>
            </div>
          )}
        </header>

        <main id="top">
          <section className="relative isolate -mt-[72px] overflow-hidden pb-24 pt-[152px] text-center sm:pt-[184px]">
            <div className={`${WRAP} relative`}>
              <h1 className="[text-shadow:0_2px_24px_#000] mx-auto max-w-3xl text-5xl font-medium leading-[1.02] tracking-[-0.045em] sm:text-7xl">
                {HEADLINE.split(' ').map((word, i) => (
                  <span key={i}>
                    <motion.span className="inline-block" initial={{ opacity: 0, y: 30, filter: 'blur(12px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }} transition={{ delay: i * 0.08, duration: 0.7 }}>
                      {word}
                    </motion.span>{' '}
                  </span>
                ))}
              </h1>
              <p className="[text-shadow:0_1px_12px_#000] mx-auto mt-6 max-w-xl text-base leading-7 text-slate-300">
                FlowPilot audits your website across six SEO categories, checks links, images and structured data, and shows you what to fix.
              </p>
              <div className="mt-8 flex flex-wrap justify-center gap-3">
                {user ? (
                  <>
                    <Link to="/dashboard" className={PRIMARY}>Go to dashboard <ArrowRight size={15} /></Link>
                    <Link to="/websites" className={GHOST}>Manage websites</Link>
                  </>
                ) : (
                  <>
                    <Link to="/register" className={PRIMARY}>
                      Create free account <ArrowRight size={15} />
                    </Link>
                    <Link to="/login" className={GHOST}>
                      Sign in
                    </Link>
                  </>
                )}
              </div>
              {!user && <p className="mt-3 text-xs text-[#8b93a3]">Free plan, no card required</p>}

              <Horizon />

              <TiltFrame>
                <AuditPreviewWidget />
              </TiltFrame>
            </div>
            <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 -z-[5] h-32 bg-gradient-to-t from-black via-black/80 to-transparent" />
          </section>

          <div className="overflow-hidden border-y border-white/10 py-5 [mask-image:linear-gradient(90deg,transparent,black_15%,black_85%,transparent)]">
            <div className="marquee flex w-max text-sm text-[#8b93a3]">
              {[...CHECKS, ...CHECKS].map((c, i) => (
                <span key={i} className="whitespace-nowrap px-8">{c}</span>
              ))}
            </div>
          </div>

          <Statement />

          <section id="features" className={`${WRAP} scroll-mt-24 py-16`}>
            <Heading title="What every audit covers" text="Clear evidence and a practical next step for each problem found." />
            <AuditTabs />
            <VisualCards />
          </section>

          <section id="engine" className={`${WRAP} scroll-mt-24 py-16`}>
            <Heading title="Three steps to your first report" text="From adding a URL to a list of fixes." />
            <ol className="grid gap-8 md:grid-cols-3">
              {STEPS.map(([title, text], i) => (
                <li key={title} className="relative border-t border-white/10 pt-5">
                  <motion.span aria-hidden="true" className="absolute -top-px left-0 h-px w-full origin-left bg-white/20" initial={{ scaleX: 0 }} whileInView={{ scaleX: 1 }} viewport={{ once: true }} transition={{ delay: i * 0.6, duration: 0.6 }} />
                  <span aria-hidden="true" className="run absolute -top-px h-[2px] w-1/5 bg-gradient-to-r from-transparent via-[#ffc06a] to-[#2f7bff]" style={{ animationDelay: `${i}s` }} />
                  <span className="rim inline-flex h-10 w-10 items-center justify-center rounded-xl text-sm">{i + 1}</span>
                  <h3 className="mt-6 text-xl font-medium">{title}</h3>
                  <p className="mt-2 text-sm leading-6 text-[#8b93a3]">{text}</p>
                </li>
              ))}
            </ol>
          </section>

          <section id="pricing" className={`${WRAP} scroll-mt-24 py-16`}>
            <Heading title="Start free, upgrade for faster audits" text="Prices in INR, billed monthly through Razorpay." />
            <div className="grid gap-4 lg:grid-cols-3">
              {PLANS.map((p) => (
                <div key={p.name} onMouseMove={trackPointer} className={`spot ${CARD} flex flex-col p-7 ${p.popular ? '!border-[#2f7bff]/70 shadow-[0_-30px_80px_-40px_#2f7bff]' : ''}`}>
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-medium">{p.name}</h3>
                    {p.popular && <span className="text-xs text-[#7fabff]">Most popular</span>}
                  </div>
                  <p className="mt-1 text-sm text-[#8b93a3]">{p.note}</p>
                  <p className="mt-8 text-5xl font-medium tracking-[-0.04em]">
                    ₹{p.price.toLocaleString('en-IN')}
                    <span className="text-sm tracking-normal text-[#8b93a3]"> / month</span>
                  </p>
                  <ul className="my-8 flex-1 space-y-3 border-t border-white/10 pt-6 text-sm text-slate-300">
                    {p.features.map((f) => (
                      <li key={f} className="flex gap-3"><Check size={16} className="shrink-0 text-[#4d8dff]" />{f}</li>
                    ))}
                  </ul>
                  {user ? (
                    <Link to="/billing" className={p.popular ? PRIMARY : GHOST}>Manage in billing</Link>
                  ) : (
                    <Link to="/register" className={p.popular ? PRIMARY : GHOST}>{p.cta}</Link>
                  )}
                </div>
              ))}
            </div>
          </section>

          <Flare>
            {user ? (
              <Link to="/dashboard" className={PRIMARY}>Go to dashboard <ArrowRight size={15} /></Link>
            ) : (
              <div className="flex flex-wrap gap-3">
                <Link to="/register" className={PRIMARY}>Start your first audit <ArrowRight size={15} /></Link>
                <Link to="/login" className={GHOST}>Sign in</Link>
              </div>
            )}
          </Flare>
        </main>

        <footer className="border-t border-white/10 pt-8">
          <div className={`${WRAP} flex flex-col justify-between gap-4 text-sm text-[#8b93a3] sm:flex-row`}>
            <span>© 2026 FlowPilot. All rights reserved.</span>
            <div className="flex gap-5">
              <a href="#features" className="hover:text-white">Features</a>
              <a href="#pricing" className="hover:text-white">Pricing</a>
              <Link to="/login" className="hover:text-white">Sign in</Link>
              <Link to="/register" className="hover:text-white">Register</Link>
            </div>
          </div>
          <div aria-hidden="true" className="mt-6 select-none bg-gradient-to-b from-white/20 to-transparent bg-clip-text text-center text-[19vw] font-semibold leading-[0.85] tracking-[-0.06em] text-transparent">
            FlowPilot
          </div>
        </footer>
      </div>
    </MotionConfig>
  );
}
