import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Accessibility, Check, FileText, Search, Sparkles, Tags, Wrench } from 'lucide-react';

export const FX_CSS = `
  .rim { border: 1px solid transparent; background: linear-gradient(#05070c,#05070c) padding-box, linear-gradient(90deg,#ffc06a,#2f7bff) border-box;
    box-shadow: inset 10px 0 14px -10px #ffc06a, inset -10px 0 14px -10px #2f7bff; }
  .beam { transform-origin: bottom; animation: beam 5s ease-in-out infinite alternate; mix-blend-mode: screen; }
  @keyframes beam { from { transform: scaleY(.7); opacity: .5 } to { transform: scaleY(1.05); opacity: 1 } }
  .twinkle { animation: twinkle 4s ease-in-out infinite alternate; }
  @keyframes twinkle { to { opacity: .2 } }
  .float { animation: float 5s ease-in-out infinite alternate; }
  @keyframes float { to { transform: translateY(-12px) } }
  .flare { animation: twinkle 3s ease-in-out infinite alternate; }
  .trace { stroke-dasharray: 14 120; animation: trace 2.6s linear infinite; }
  @keyframes trace { to { stroke-dashoffset: -134 } }
  .run { animation: run 3s ease-in-out infinite; }
  @keyframes run { from { left: 0; opacity: 0 } 30% { opacity: 1 } to { left: 80%; opacity: 0 } }
  .aurora-drift { animation: aurora-drift 14s ease-in-out infinite alternate; will-change: transform, opacity; }
  @keyframes aurora-drift { from { transform: translateX(-2%) scaleY(0.96); opacity: 0.85 } to { transform: translateX(2%) scaleY(1.04); opacity: 1 } }
  .rim-revolve { animation: rim-revolve 18s linear infinite; will-change: transform; }
  @keyframes rim-revolve { from { transform: rotate(0deg) } to { transform: rotate(360deg) } }
  @media (prefers-reduced-motion: reduce) { .beam,.twinkle,.float,.flare,.trace,.run,.aurora-drift,.rim-revolve { animation: none } }
`;

const BEAMS = [
  '#7a2800',
  '#b84205',
  '#ee6b0e',
  '#ff8c1a',
  '#ffb347',
  '#ffd9a0',
  '#e8f1ff',
  '#70b5ff',
  '#257cff',
  '#0f56d6',
  '#093b9c',
  '#05215c',
];

const STARS = Array.from({ length: 120 }, (_, i) => {
  const x = ((i * 137.5) % 100).toFixed(2);
  const y = ((i * 79) % 860).toFixed(0);
  const alpha = i % 7 === 0 ? '#ffffffaa' : i % 3 === 0 ? '#ffffff55' : '#ffffff2b';
  return `${x}vw ${y}px ${alpha}`;
}).join(',');

// Sweeping cosmic aurora & giant true-circle planetary horizon behind the hero preview
export function Horizon() {
  return (
    <div aria-hidden="true" className="pointer-events-none relative h-28 sm:h-36">
      {/* Starfield spanning up behind hero text */}
      <div className="twinkle absolute bottom-0 left-1/2 -z-30 h-[920px] w-screen -translate-x-1/2">
        <div className="h-px w-px rounded-full" style={{ boxShadow: STARS }} />
      </div>

      {/* Wide seamless warm-amber to cobalt-blue aurora backdrop & rays */}
      <div className="absolute -bottom-32 left-1/2 -z-20 h-[820px] w-[140vw] min-w-[1400px] -translate-x-1/2 [mask-image:radial-gradient(64%_82%_at_50%_88%,black_15%,rgba(0,0,0,0.65)_48%,transparent_78%)]">
        {/* Soft ambient warm-left / cool-right atmospheric bloom */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(48% 58% at 32% 84%, rgba(255,115,20,0.52), transparent 72%), radial-gradient(48% 58% at 68% 84%, rgba(30,115,255,0.52), transparent 72%), radial-gradient(36% 48% at 50% 88%, rgba(255,236,210,0.38), transparent 68%)',
          }}
        />

        {/* Drifting vertical aurora light curtains */}
        <div className="aurora-drift absolute inset-x-[12%] bottom-0 flex h-[640px] items-end">
          {BEAMS.map((color, i) => (
            <div
              key={color}
              className="beam flex-1 scale-x-[1.85] blur-2xl"
              style={{
                height: `${58 + ((i * 29) % 42)}%`,
                background: `linear-gradient(to top, ${color} 0%, ${color}88 35%, transparent 100%)`,
                animationDelay: `${-i * 0.65}s`,
              }}
            />
          ))}
        </div>
      </div>

      {/* Giant 1:1 true-circle planet sphere (large radius keeps a clean sweeping horizon arc) */}
      <div
        className="absolute left-1/2 top-8 -z-10 aspect-square w-[max(1200px,220vw)] -translate-x-1/2 overflow-hidden rounded-full bg-[#020307] sm:top-10"
        style={{
          boxShadow:
            '0 -2px 14px 1px rgba(255,248,238,0.88), -140px -20px 95px 10px rgba(255,118,24,0.52), 140px -20px 95px 10px rgba(36,125,255,0.56), 0 -18px 80px 8px rgba(185,220,255,0.45)',
        }}
      >
        {/* Warm-left to cool-right atmospheric rim glow inside the upper horizon */}
        <div
          className="absolute inset-0 rounded-full"
          style={{
            background:
              'radial-gradient(60% 24% at 30% 0%, rgba(255,130,30,0.3), transparent 65%), radial-gradient(60% 24% at 70% 0%, rgba(45,135,255,0.34), transparent 65%), radial-gradient(40% 18% at 50% 0%, rgba(240,248,255,0.26), transparent 60%)',
          }}
        />

        {/* Subtle revolving sheen along the planet rim */}
        <div
          className="rim-revolve absolute inset-0 opacity-45"
          style={{
            background:
              'conic-gradient(from 0deg at 50% 50%, transparent 0deg, rgba(255,190,115,0.4) 35deg, rgba(160,210,255,0.45) 70deg, transparent 120deg, transparent 360deg)',
            maskImage: 'radial-gradient(circle closest-side, transparent 96.5%, black 99.4%, transparent 100%)',
            WebkitMaskImage: 'radial-gradient(circle closest-side, transparent 96.5%, black 99.4%, transparent 100%)',
          }}
        />

        {/* Dark planetary body fade so lower section remains crisp obsidian */}
        <div
          className="absolute inset-0 rounded-full"
          style={{
            background:
              'radial-gradient(circle at 50% 42%, transparent 62%, rgba(0,0,0,0.92) 96%), linear-gradient(to bottom, transparent 0%, rgba(2,3,7,0.88) 12%, #000 26%)',
            boxShadow: 'inset 0 2px 18px rgba(255,255,255,0.55)',
          }}
        />
      </div>
    </div>
  );
}

const TABS = [
  { name: 'Crawl', title: 'Page audit', text: 'Reads each page the way a search crawler would.', items: ['Titles and meta descriptions', 'Heading structure', 'Robots and noindex rules', 'Mobile viewport'] },
  { name: 'Schema', title: 'Schema and social tags', text: 'Checks how your pages appear in results and shares.', items: ['JSON-LD structured data', 'Canonical URLs', 'Open Graph metadata', 'Links and images over HTTP'] },
  { name: 'AI fixes', title: 'AI suggestions', text: 'On Pro and Business, saved reports become a prioritized fix list.', items: ['SEO', 'Performance', 'Accessibility', 'Content'] },
];

export function AuditTabs() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const still = useReducedMotion();
  useEffect(() => {
    if (paused || still) return undefined;
    const id = setTimeout(() => setActive((a) => (a + 1) % TABS.length), 4500);
    return () => clearTimeout(id);
  }, [active, paused, still]);
  const tab = TABS[active];
  return (
    <div onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
      <div className="mb-6 flex justify-center gap-3">
        {TABS.map((t, i) => (
          <button key={t.name} type="button" aria-pressed={i === active} onClick={() => setActive(i)} className={`rounded-full px-5 py-2 text-sm font-medium transition ${i === active ? 'bg-white text-black' : 'bg-white/10 text-white'}`}>{t.name}</button>
        ))}
      </div>
      <div className="min-h-[360px] rounded-3xl border border-white/10 bg-[radial-gradient(ellipse_at_0%_100%,#3a1e06,transparent_60%),radial-gradient(ellipse_at_100%_0%,#0a2247,transparent_60%)] p-6 sm:p-10">
        <AnimatePresence mode="wait">
          <motion.div key={active} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -14 }} className="grid gap-8 md:grid-cols-2">
            <div>
              <h3 className="text-3xl font-medium tracking-tight">{tab.title}</h3>
              <p className="mt-3 max-w-sm text-slate-400">{tab.text}</p>
            </div>
            <ul className="space-y-3">
              {tab.items.map((item, i) => (
                <motion.li key={item} initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.15 + i * 0.15 }} className="flex items-center gap-3 rounded-xl border border-white/10 bg-black/40 px-4 py-3.5 text-sm">
                  <Check size={16} className="text-[#ffc06a]" />{item}
                </motion.li>
              ))}
            </ul>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

const LINES = ['M0 20L400 130', 'M0 240L400 60', 'M70 0L250 300', 'M330 0L90 300', 'M0 110L400 250'];

function Orbit() {
  const still = useReducedMotion();
  return (
    <svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" className="h-full w-full">
      {LINES.map((d, i) => (
        <g key={d}>
          <path d={d} stroke="#ffffff1f" />
          {!still && <circle r="2.5" fill={i % 2 ? '#3b9dff' : '#ffd23f'} style={{ filter: 'drop-shadow(0 0 6px currentColor)' }}><animateMotion dur={`${3 + i}s`} repeatCount="indefinite" path={d} /></circle>}
        </g>
      ))}
    </svg>
  );
}

function Circuit() {
  const half = ['M195 60H165L145 80H125V115L105 130V165L125 180V215H165L185 235H195Z', 'M195 100H170L155 115H135', 'M195 150H165L150 165H125', 'M195 195H175L160 205H145'];
  const draw = (cls, color) => half.map((d) => <path key={d} d={d} className={cls} stroke={color} fill="none" strokeWidth="2" />);
  return (
    <svg viewBox="0 0 400 300" className="h-full w-full">
      <g>{draw('', '#ffffff66')}{draw('trace', '#ffd23f')}</g>
      <g transform="matrix(-1 0 0 1 400 0)">{draw('', '#ffffff66')}{draw('trace', '#4db2ff')}</g>
    </svg>
  );
}

export function VisualCards() {
  const cards = [
    { title: 'Scheduled audits', text: 'Runs daily, hourly or every 15 minutes depending on your plan, with automatic retries.', Art: Orbit },
    { title: 'Six-category score', text: 'A 0–100 score across metadata, content, indexability, technical, accessibility and enhancements.', Art: Circuit },
  ];
  return (
    <div className="mt-5 grid gap-5 md:grid-cols-2">
      {cards.map(({ title, text, Art }) => (
        <article key={title} className="relative h-[420px] overflow-hidden rounded-3xl border border-white/10 bg-[radial-gradient(circle_at_30%_45%,rgba(255,150,30,.45),transparent_45%),radial-gradient(circle_at_70%_45%,rgba(30,120,255,.45),transparent_45%)]">
          <div className="h-72"><Art /></div>
          <div className="absolute inset-x-4 bottom-4 rounded-2xl border border-white/20 bg-black/60 p-5 backdrop-blur-xl">
            <h3 className="text-2xl font-medium">{title}</h3>
            <p className="mt-2 text-sm leading-6 text-slate-400">{text}</p>
          </div>
        </article>
      ))}
    </div>
  );
}

const ICONS = [Tags, FileText, Search, Wrench, Accessibility, Sparkles];

export function Flare({ children }) {
  return (
    <section className="relative isolate overflow-hidden py-28">
      <div aria-hidden="true" className="flare absolute inset-0 -z-10">
        <div className="absolute inset-y-0 left-1/2 w-[3px] bg-gradient-to-b from-transparent via-[#ff7a1a] to-transparent shadow-[0_0_30px_6px_#ff6a0088]" />
        <div className="absolute left-0 top-2/3 h-px w-full bg-gradient-to-r from-transparent via-[#ffb35c] to-transparent" />
        <div className="absolute left-1/2 top-2/3 h-40 w-40 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,#fff,#ff8a1f_15%,transparent_65%)]" />
      </div>
      <div className="mx-auto grid max-w-6xl items-center gap-14 px-5 sm:px-8 md:grid-cols-2">
        <div>
          <h2 className="text-4xl font-medium tracking-[-0.03em] sm:text-5xl">Catch the problem before your traffic does</h2>
          <div className="mt-8">{children}</div>
        </div>
        <div aria-hidden="true" className="grid grid-cols-3 justify-items-center gap-8">
          {ICONS.map((Icon, i) => (
            <div key={i} className="float" style={{ animationDelay: `${-i * 0.8}s` }}>
              <div className="rim flex h-20 w-20 items-center justify-center rounded-2xl sm:h-24 sm:w-24"><Icon size={34} /></div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}