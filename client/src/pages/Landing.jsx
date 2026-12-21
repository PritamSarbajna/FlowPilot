import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AnimatePresence,
  MotionConfig,
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react';
import { Activity, ArrowRight, Check, LogOut, Menu, X } from 'lucide-react';

import { useAuth } from '../context/AuthContext';
import AuditPreviewWidget from '../components/landing/AuditPreviewWidget';
import { AuditTabs, Flare, FX_CSS, Horizon, VisualCards } from '../components/landing/Effects.jsx';
import { ScrollProgressBar } from '../components/ui/MotionPrimitives';
import { trackPointer } from '../utils/spotlight';
import { EASE_OUT, SPRING_BOUNCY, SPRING_SNAPPY } from '../utils/motion';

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
    <motion.div
      initial={{ opacity: 0, y: 22 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 0.55, ease: EASE_OUT }}
      className="relative mb-12 flex flex-col justify-between gap-4 pb-6 md:flex-row md:items-end"
    >
      <h2 className="max-w-xl text-3xl font-medium tracking-[-0.03em] sm:text-5xl">{title}</h2>
      <p className="max-w-xs text-sm leading-6 text-[#8b93a3]">{text}</p>
      <motion.span
        aria-hidden="true"
        initial={{ scaleX: 0 }}
        whileInView={{ scaleX: 1 }}
        viewport={{ once: true, amount: 0.5 }}
        transition={{ duration: 0.75, ease: EASE_OUT }}
        className="absolute inset-x-0 bottom-0 h-px origin-left bg-white/10"
      />
    </motion.div>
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

// Preview starts tilted back and glides flat with spring physics as you scroll
function TiltFrame({ children }) {
  const still = useReducedMotion();
  const { scrollY } = useScroll();
  const rawRotateX = useTransform(scrollY, [0, 460], [22, 0]);
  const rawScale = useTransform(scrollY, [0, 460], [0.92, 1]);
  const rotateX = useSpring(rawRotateX, { stiffness: 160, damping: 26 });
  const scale = useSpring(rawScale, { stiffness: 160, damping: 26 });

  return (
    <div className="relative -mt-4 [perspective:1200px] sm:-mt-6">
      <motion.div
        style={still ? undefined : { rotateX, scale }}
        whileHover={still ? undefined : { y: -4 }}
        transition={SPRING_SNAPPY}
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
  const [hoveredNav, setHoveredNav] = useState(null);
  const still = useReducedMotion();

  const footerRef = useRef(null);
  const { scrollYProgress: footerProgress } = useScroll({
    target: footerRef,
    offset: ['start end', 'end end'],
  });
  const wordmarkScale = useTransform(footerProgress, [0, 1], [0.92, 1]);
  const wordmarkOpacity = useTransform(footerProgress, [0, 0.7, 1], [0.25, 0.75, 1]);

  const accountActions = loading ? (
    <div className="h-10 w-32 animate-pulse rounded-lg bg-white/5" />
  ) : user ? (
    <>
      <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
        <Link to="/dashboard" className={PRIMARY}>Open dashboard</Link>
      </motion.div>
      <motion.button
        type="button"
        onClick={logout}
        whileHover={{ scale: 1.04 }}
        whileTap={{ scale: 0.95 }}
        className={GHOST}
        aria-label="Sign out"
      >
        <LogOut size={15} />
      </motion.button>
    </>
  ) : (
    <>
      <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
        <Link to="/login" className={GHOST}>Sign in</Link>
      </motion.div>
      <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
        <Link to="/register" className={PRIMARY}>Get started</Link>
      </motion.div>
    </>
  );

  return (
    <MotionConfig reducedMotion="user">
      <div className="landing relative min-h-screen overflow-x-clip bg-black text-[#f2f4f8]">
        <ScrollProgressBar />

        <style>{FX_CSS}</style>
        <style>{`
          .horizon { animation: breathe 7s ease-in-out infinite; }
          @keyframes breathe { 50% { filter: brightness(1.6); } }
          .marquee { animation: slide 32s linear infinite; }
          @keyframes slide { to { transform: translateX(-50%); } }
          @media (prefers-reduced-motion: reduce) { .horizon, .marquee { animation: none; } }
        `}</style>

        <motion.header
          initial={{ y: -18, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.5, ease: EASE_OUT }}
          className="sticky top-0 z-40 border-b border-white/[0.06] bg-black/40 backdrop-blur-xl"
        >
          <div className={`${WRAP} flex h-[72px] items-center justify-between`}>
            <motion.a
              href="#top"
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              className="flex items-center gap-2 text-lg font-semibold tracking-tight"
            >
              <Activity size={20} className="text-[#4d8dff]" /> FlowPilot
            </motion.a>

            <nav
              aria-label="Primary"
              onMouseLeave={() => setHoveredNav(null)}
              className="hidden gap-1 rounded-xl border border-white/10 bg-white/[0.04] p-1 md:flex"
            >
              {NAV.map(([label, href]) => (
                <a
                  key={href}
                  href={href}
                  onMouseEnter={() => setHoveredNav(href)}
                  className="relative rounded-lg px-4 py-1.5 text-sm text-slate-300 transition hover:text-white"
                >
                  {hoveredNav === href && (
                    <motion.span
                      layoutId="landing-nav-hover"
                      transition={SPRING_SNAPPY}
                      className="absolute inset-0 rounded-lg bg-white/10"
                    />
                  )}
                  <span className="relative z-10">{label}</span>
                </a>
              ))}
            </nav>

            <div className="hidden gap-2 md:flex">{accountActions}</div>

            <motion.button
              type="button"
              whileTap={{ scale: 0.9 }}
              onClick={() => setMenuOpen((v) => !v)}
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              className="p-2 md:hidden"
            >
              <AnimatePresence mode="wait" initial={false}>
                {menuOpen ? (
                  <motion.span
                    key="close"
                    initial={{ rotate: -90, opacity: 0 }}
                    animate={{ rotate: 0, opacity: 1 }}
                    exit={{ rotate: 90, opacity: 0 }}
                    transition={{ duration: 0.16 }}
                    className="inline-flex"
                  >
                    <X size={22} />
                  </motion.span>
                ) : (
                  <motion.span
                    key="open"
                    initial={{ rotate: 90, opacity: 0 }}
                    animate={{ rotate: 0, opacity: 1 }}
                    exit={{ rotate: -90, opacity: 0 }}
                    transition={{ duration: 0.16 }}
                    className="inline-flex"
                  >
                    <Menu size={22} />
                  </motion.span>
                )}
              </AnimatePresence>
            </motion.button>
          </div>

          <AnimatePresence>
            {menuOpen && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.24, ease: EASE_OUT }}
                className="overflow-hidden border-t border-white/10 bg-black md:hidden"
              >
                <div className="space-y-1 px-5 py-4">
                  {NAV.map(([label, href], idx) => (
                    <motion.a
                      key={href}
                      href={href}
                      onClick={() => setMenuOpen(false)}
                      initial={{ opacity: 0, x: -12 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: idx * 0.05 }}
                      className="block py-2 text-slate-300"
                    >
                      {label}
                    </motion.a>
                  ))}
                  <div className="flex flex-wrap gap-2 pt-3">{accountActions}</div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.header>

        <main id="top">
          <section className="relative isolate -mt-[72px] overflow-hidden pb-24 pt-[152px] text-center sm:pt-[184px]">
            <div className={`${WRAP} relative`}>
              <h1 className="[text-shadow:0_2px_24px_#000] mx-auto max-w-3xl text-5xl font-medium leading-[1.02] tracking-[-0.045em] sm:text-7xl">
                {HEADLINE.split(' ').map((word, i) => (
                  <span key={i}>
                    <motion.span
                      className="inline-block"
                      initial={{ opacity: 0, y: 32, filter: 'blur(12px)' }}
                      animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                      transition={{ delay: i * 0.075, duration: 0.72, ease: EASE_OUT }}
                    >
                      {word}
                    </motion.span>{' '}
                  </span>
                ))}
              </h1>

              <motion.p
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.52, duration: 0.65, ease: EASE_OUT }}
                className="[text-shadow:0_1px_12px_#000] mx-auto mt-6 max-w-xl text-base leading-7 text-slate-300"
              >
                FlowPilot audits your website across six SEO categories, checks links, images and structured data, and shows you what to fix.
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.66, duration: 0.6, ease: EASE_OUT }}
                className="mt-8 flex flex-wrap justify-center gap-3"
              >
                {user ? (
                  <>
                    <motion.div whileHover={{ scale: 1.04, y: -2 }} whileTap={{ scale: 0.96 }}>
                      <Link to="/dashboard" className={`${PRIMARY} group`}>
                        Go to dashboard
                        <ArrowRight size={15} className="transition-transform group-hover:translate-x-1" />
                      </Link>
                    </motion.div>
                    <motion.div whileHover={{ scale: 1.03, y: -2 }} whileTap={{ scale: 0.96 }}>
                      <Link to="/websites" className={GHOST}>Manage websites</Link>
                    </motion.div>
                  </>
                ) : (
                  <>
                    <motion.div whileHover={{ scale: 1.04, y: -2 }} whileTap={{ scale: 0.96 }}>
                      <Link to="/register" className={`${PRIMARY} group`}>
                        Create free account
                        <ArrowRight size={15} className="transition-transform group-hover:translate-x-1" />
                      </Link>
                    </motion.div>
                    <motion.div whileHover={{ scale: 1.03, y: -2 }} whileTap={{ scale: 0.96 }}>
                      <Link to="/login" className={GHOST}>
                        Sign in
                      </Link>
                    </motion.div>
                  </>
                )}
              </motion.div>

              {!user && (
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.85, duration: 0.5 }}
                  className="mt-3 text-xs text-[#8b93a3]"
                >
                  Free plan, no card required
                </motion.p>
              )}

              <Horizon />

              <TiltFrame>
                <AuditPreviewWidget />
              </TiltFrame>
            </div>
            <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 -z-[5] h-32 bg-gradient-to-t from-black via-black/80 to-transparent" />
          </section>

          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="overflow-hidden border-y border-white/10 py-5 [mask-image:linear-gradient(90deg,transparent,black_15%,black_85%,transparent)]"
          >
            <div className="marquee flex w-max text-sm text-[#8b93a3]">
              {[...CHECKS, ...CHECKS].map((c, i) => (
                <span key={i} className="whitespace-nowrap px-8 transition-colors hover:text-white">{c}</span>
              ))}
            </div>
          </motion.div>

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
                <motion.li
                  key={title}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ delay: i * 0.12, duration: 0.5, ease: EASE_OUT }}
                  whileHover={{ y: -4 }}
                  className="relative border-t border-white/10 pt-5"
                >
                  <motion.span
                    aria-hidden="true"
                    className="absolute -top-px left-0 h-px w-full origin-left bg-white/20"
                    initial={{ scaleX: 0 }}
                    whileInView={{ scaleX: 1 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.25, duration: 0.65, ease: EASE_OUT }}
                  />
                  <span aria-hidden="true" className="run absolute -top-px h-[2px] w-1/5 bg-gradient-to-r from-transparent via-[#ffc06a] to-[#2f7bff]" style={{ animationDelay: `${i}s` }} />
                  <motion.span
                    whileHover={{ scale: 1.12, rotate: 6 }}
                    transition={SPRING_BOUNCY}
                    className="rim inline-flex h-10 w-10 items-center justify-center rounded-xl text-sm font-medium"
                  >
                    {i + 1}
                  </motion.span>
                  <h3 className="mt-6 text-xl font-medium">{title}</h3>
                  <p className="mt-2 text-sm leading-6 text-[#8b93a3]">{text}</p>
                </motion.li>
              ))}
            </ol>
          </section>

          <section id="pricing" className={`${WRAP} scroll-mt-24 py-16`}>
            <Heading title="Start free, upgrade for faster audits" text="Prices in INR, billed monthly through Razorpay." />
            <div className="grid gap-4 lg:grid-cols-3">
              {PLANS.map((p, idx) => (
                <motion.div
                  key={p.name}
                  onMouseMove={trackPointer}
                  initial={{ opacity: 0, y: 28, scale: 0.97 }}
                  whileInView={{ opacity: 1, y: 0, scale: 1 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ delay: idx * 0.1, duration: 0.55, ease: EASE_OUT }}
                  whileHover={{ y: -6 }}
                  className={`spot ${CARD} flex flex-col p-7 transition-colors ${p.popular ? '!border-[#2f7bff]/70 shadow-[0_-30px_80px_-40px_#2f7bff]' : ''}`}
                >
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-medium">{p.name}</h3>
                    {p.popular && (
                      <motion.span
                        animate={still ? undefined : { opacity: [0.75, 1, 0.75] }}
                        transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
                        className="text-xs text-[#7fabff]"
                      >
                        Most popular
                      </motion.span>
                    )}
                  </div>
                  <p className="mt-1 text-sm text-[#8b93a3]">{p.note}</p>
                  <p className="mt-8 text-5xl font-medium tracking-[-0.04em]">
                    ₹{p.price.toLocaleString('en-IN')}
                    <span className="text-sm tracking-normal text-[#8b93a3]"> / month</span>
                  </p>
                  <ul className="my-8 flex-1 space-y-3 border-t border-white/10 pt-6 text-sm text-slate-300">
                    {p.features.map((f, fIdx) => (
                      <motion.li
                        key={f}
                        initial={{ opacity: 0, x: -8 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: 0.1 + idx * 0.08 + fIdx * 0.04, duration: 0.3 }}
                        className="flex gap-3"
                      >
                        <Check size={16} className="shrink-0 text-[#4d8dff]" />
                        {f}
                      </motion.li>
                    ))}
                  </ul>
                  <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                    {user ? (
                      <Link to="/billing" className={`${p.popular ? PRIMARY : GHOST} w-full`}>Manage in billing</Link>
                    ) : (
                      <Link to="/register" className={`${p.popular ? PRIMARY : GHOST} w-full`}>{p.cta}</Link>
                    )}
                  </motion.div>
                </motion.div>
              ))}
            </div>
          </section>

          <Flare>
            {user ? (
              <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }} className="inline-block">
                <Link to="/dashboard" className={PRIMARY}>Go to dashboard <ArrowRight size={15} /></Link>
              </motion.div>
            ) : (
              <div className="flex flex-wrap gap-3">
                <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
                  <Link to="/register" className={PRIMARY}>Start your first audit <ArrowRight size={15} /></Link>
                </motion.div>
                <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
                  <Link to="/login" className={GHOST}>Sign in</Link>
                </motion.div>
              </div>
            )}
          </Flare>
        </main>

        <footer ref={footerRef} className="border-t border-white/10 pt-8">
          <div className={`${WRAP} flex flex-col justify-between gap-4 text-sm text-[#8b93a3] sm:flex-row`}>
            <span>© 2026 FlowPilot. All rights reserved.</span>
            <div className="flex gap-5">
              <a href="#features" className="hover:text-white">Features</a>
              <a href="#pricing" className="hover:text-white">Pricing</a>
              <Link to="/login" className="hover:text-white">Sign in</Link>
              <Link to="/register" className="hover:text-white">Register</Link>
            </div>
          </div>
          <motion.div
            aria-hidden="true"
            style={still ? undefined : { scale: wordmarkScale, opacity: wordmarkOpacity }}
            className="mt-6 origin-bottom select-none bg-gradient-to-b from-white/20 to-transparent bg-clip-text text-center text-[19vw] font-semibold leading-[0.85] tracking-[-0.06em] text-transparent"
          >
            FlowPilot
          </motion.div>
        </footer>
      </div>
    </MotionConfig>
  );
}
