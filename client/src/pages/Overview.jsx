import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  Globe,
  Activity,
  Sparkles,
  ArrowUpRight,
  Plus,
  ArrowRight,
  ShieldCheck,
} from 'lucide-react';

import api from '../api/axios';
import { PageHeader, SpotCard } from '../components/ui/CosmicUI';
import { trackPointer } from '../utils/spotlight';

function StatCard({ title, value, description, icon: Icon, glowClass, iconClass, index }) {
  return (
    <SpotCard delay={index * 0.08} className="trace-line group overflow-hidden p-6">
      <div
        className={`pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full ${glowClass} opacity-[0.14] blur-2xl transition-opacity duration-300 group-hover:opacity-30`}
      />

      <div className="relative flex items-start justify-between">
        <div>
          <p className="text-sm text-[#8b93a3]">{title}</p>
          <motion.h2
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: index * 0.08 + 0.1 }}
            className="mt-4 text-4xl font-semibold tracking-tight text-white"
          >
            {value}
          </motion.h2>
          <p className="mt-3 text-xs text-slate-500">{description}</p>
        </div>

        <div className={`rim rounded-xl p-3 ${iconClass}`}>
          <Icon size={20} />
        </div>
      </div>
    </SpotCard>
  );
}

export default function Overview() {
  const [websiteCount, setWebsiteCount] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    const loadWebsites = async () => {
      try {
        const response = await api.get('/websites');

        if (active) {
          setWebsiteCount(response.data.count);
        }
      } catch {
        if (active) {
          setError('Unable to load your website information.');
        }
      }
    };

    loadWebsites();

    return () => {
      active = false;
    };
  }, []);

  return (
    <div>
      <PageHeader
        eyebrow="Workspace overview"
        title="Your growth starts here."
        description="Monitor your websites and discover opportunities to improve."
        dotColor="bg-emerald-400"
        action={
          <Link
            to="/websites"
            className="rim inline-flex h-11 items-center justify-center gap-2 rounded-xl px-5 text-sm font-semibold text-white"
          >
            <Plus size={17} />
            Add website
          </Link>
        }
      />

      {error && (
        <div className="mb-6 rounded-xl border border-rose-500/25 bg-rose-500/[0.08] p-4 text-sm text-rose-300">
          {error}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard
          index={0}
          title="Websites"
          value={websiteCount === null ? '—' : websiteCount}
          description="Websites in your workspace"
          icon={Globe}
          glowClass="bg-[#2f7bff]"
          iconClass="text-[#7fabff]"
        />

        <StatCard
          index={1}
          title="SEO audits"
          value="—"
          description="Audit engine ready"
          icon={Activity}
          glowClass="bg-[#ff8a1f]"
          iconClass="text-[#ffc06a]"
        />

        <StatCard
          index={2}
          title="AI insights"
          value="—"
          description="Available after your first audit"
          icon={Sparkles}
          glowClass="bg-emerald-400"
          iconClass="text-emerald-300"
        />
      </div>

      <div className="mt-8 grid gap-5 xl:grid-cols-[1.5fr_1fr]">
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.22 }}
          onMouseMove={trackPointer}
          className="spot cosmic-card trace-line relative min-h-[280px] overflow-hidden rounded-2xl p-7"
        >
          <div className="pointer-events-none absolute -left-16 -bottom-24 h-64 w-64 rounded-full bg-[#ff8a1f]/[0.1] blur-[95px]" />
          <div className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-[#2f7bff]/[0.14] blur-[95px]" />

          <div className="relative">
            <div className="rim mb-6 flex h-12 w-12 items-center justify-center rounded-2xl text-[#7fabff]">
              <Globe size={23} />
            </div>

            <h2 className="text-xl font-semibold text-white">
              Bring your website into FlowPilot
            </h2>

            <p className="mt-3 max-w-lg text-sm leading-6 text-[#8b93a3]">
              Connect your website to start building your SEO intelligence
              workspace. Your first audit will reveal what needs attention.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-4">
              <Link
                to="/websites"
                className="rim inline-flex h-10 items-center gap-2 rounded-xl px-4 text-sm font-semibold text-white"
              >
                Manage websites
                <ArrowRight size={15} />
              </Link>

              <Link
                to="/audits"
                className="inline-flex h-10 items-center gap-2 rounded-xl border border-white/15 px-4 text-sm font-medium text-slate-300 transition hover:border-white/30 hover:bg-white/5 hover:text-white"
              >
                View audits
              </Link>
            </div>
          </div>
        </motion.section>

        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.32 }}
          onMouseMove={trackPointer}
          className="spot cosmic-card rounded-2xl p-7"
        >
          <div className="flex items-center gap-3">
            <div className="rounded-xl border border-emerald-400/20 bg-emerald-400/10 p-3 text-emerald-300">
              <ShieldCheck size={21} />
            </div>
            <div>
              <h2 className="font-semibold text-white">Workspace status</h2>
              <p className="text-xs text-[#8b93a3]">Account overview</p>
            </div>
          </div>

          <div className="mt-7 space-y-5">
            <div className="flex items-center justify-between text-sm">
              <span className="text-[#8b93a3]">Website connection</span>
              <span className="font-medium text-slate-200">
                {websiteCount === null ? 'Checking...' : websiteCount > 0 ? 'Connected' : 'Not configured'}
              </span>
            </div>

            <div className="h-px bg-white/[0.07]" />

            <div className="flex items-center justify-between text-sm">
              <span className="text-[#8b93a3]">SEO monitoring</span>
              <span className="text-[#7fabff]">Active engine</span>
            </div>

            <div className="h-px bg-white/[0.07]" />

            <div className="flex items-center justify-between text-sm">
              <span className="text-[#8b93a3]">AI recommendations</span>
              <span className="text-[#ffc06a]">Plan based</span>
            </div>
          </div>

          <div className="mt-7 flex items-center gap-2 rounded-xl border border-white/[0.07] bg-white/[0.025] p-3 text-xs text-[#8b93a3]">
            <ArrowUpRight size={15} className="text-[#4d8dff]" />
            Your workspace is ready to grow.
          </div>
        </motion.section>
      </div>
    </div>
  );
}
