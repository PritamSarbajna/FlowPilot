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

function StatCard({ title, value, description, icon: Icon, color, index }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 22 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.09, duration: 0.45 }}
      whileHover={{ y: -5 }}
      className="group relative overflow-hidden rounded-2xl border border-white/[0.07] bg-[#101422] p-6"
    >
      <div className={`absolute -right-8 -top-8 h-28 w-28 rounded-full ${color} opacity-[0.08] blur-2xl transition-opacity group-hover:opacity-20`} />

      <div className="relative flex items-start justify-between">
        <div>
          <p className="text-sm text-slate-400">{title}</p>
          <h2 className="mt-4 text-4xl font-bold tracking-tight text-white">
            {value}
          </h2>
          <p className="mt-3 text-xs text-slate-500">{description}</p>
        </div>

        <div className={`rounded-xl border border-white/[0.06] bg-white/[0.04] p-3 ${color.replace('bg-', 'text-')}`}>
          <Icon size={21} />
        </div>
      </div>
    </motion.div>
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
      <div className="mb-9 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div>
          <div className="mb-3 flex items-center gap-2">
            <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
            <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-violet-300">
              Workspace overview
            </span>
          </div>

          <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Your growth starts here.
          </h1>

          <p className="mt-3 text-sm text-slate-400">
            Monitor your websites and discover opportunities to improve.
          </p>
        </div>

        <Link
          to="/websites"
          className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-5 text-sm font-semibold text-white shadow-lg shadow-violet-900/30 transition hover:brightness-110"
        >
          <Plus size={17} />
          Add website
        </Link>
      </div>

      {error && (
        <div className="mb-6 rounded-xl border border-red-500/20 bg-red-500/[0.07] p-4 text-sm text-red-300">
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
          color="bg-violet-400"
        />

        <StatCard
          index={1}
          title="SEO audits"
          value="—"
          description="Audit engine coming soon"
          icon={Activity}
          color="bg-blue-400"
        />

        <StatCard
          index={2}
          title="AI insights"
          value="—"
          description="Available after your first audit"
          icon={Sparkles}
          color="bg-fuchsia-400"
        />
      </div>

      <div className="mt-8 grid gap-5 xl:grid-cols-[1.5fr_1fr]">
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
          className="relative min-h-[270px] overflow-hidden rounded-2xl border border-white/[0.07] bg-[#101422] p-7"
        >
          <div className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-violet-600/10 blur-[90px]" />

          <div className="relative">
            <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-2xl border border-violet-400/20 bg-violet-500/10 text-violet-300">
              <Globe size={23} />
            </div>

            <h2 className="text-xl font-bold text-white">
              Bring your website into FlowPilot
            </h2>

            <p className="mt-3 max-w-lg text-sm leading-6 text-slate-400">
              Connect your website to start building your SEO intelligence
              workspace. Your first audit will reveal what needs attention.
            </p>

            <Link
              to="/websites"
              className="mt-7 inline-flex items-center gap-2 text-sm font-semibold text-violet-300 transition hover:text-violet-200"
            >
              Manage websites
              <ArrowRight size={16} />
            </Link>
          </div>
        </motion.section>

        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35 }}
          className="rounded-2xl border border-white/[0.07] bg-[#101422] p-7"
        >
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-emerald-400/10 p-3 text-emerald-300">
              <ShieldCheck size={21} />
            </div>
            <div>
              <h2 className="font-semibold text-white">Workspace status</h2>
              <p className="text-xs text-slate-500">Account overview</p>
            </div>
          </div>

          <div className="mt-7 space-y-5">
            <div className="flex items-center justify-between text-sm">
              <span className="text-slate-400">Website connection</span>
              <span className="text-slate-300">
                {websiteCount === null ? 'Checking...' : websiteCount > 0 ? 'Connected' : 'Not configured'}
              </span>
            </div>

            <div className="h-px bg-white/[0.06]" />

            <div className="flex items-center justify-between text-sm">
              <span className="text-slate-400">SEO monitoring</span>
              <span className="text-slate-500">Coming soon</span>
            </div>

            <div className="h-px bg-white/[0.06]" />

            <div className="flex items-center justify-between text-sm">
              <span className="text-slate-400">AI recommendations</span>
              <span className="text-slate-500">Coming soon</span>
            </div>
          </div>

          <div className="mt-7 flex items-center gap-2 rounded-xl bg-white/[0.03] p-3 text-xs text-slate-500">
            <ArrowUpRight size={15} />
            Your workspace is ready to grow.
          </div>
        </motion.section>
      </div>
    </div>
  );
}