
import { motion } from 'motion/react';
import {
  Globe,
  ExternalLink,
  Trash2,
  Clock3,
  CalendarDays,
  Activity,
  Search,
  LoaderCircle,
} from 'lucide-react';

function getStatus(website) {
  if (website.lastAuditStatus === 'completed') {
    return {
      label: 'Audit completed',
      color: 'text-emerald-300 bg-emerald-400/10 border-emerald-400/20',
    };
  }

  if (
    website.lastAuditStatus === 'running' ||
    website.lastAuditStatus === 'pending'
  ) {
    return {
      label: 'Audit running',
      color: 'text-blue-300 bg-blue-400/10 border-blue-400/20',
    };
  }

  if (website.lastAuditStatus === 'failed') {
    return {
      label: 'Audit failed',
      color: 'text-red-300 bg-red-400/10 border-red-400/20',
    };
  }

  return {
    label: 'Not audited',
    color: 'text-slate-400 bg-white/[0.04] border-white/[0.08]',
  };
}

function formatDate(date) {
  if (!date) return 'Never';

  return new Intl.DateTimeFormat('en', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date(date));
}

export default function WebsiteCard({
  website,
  onDelete,
  onRunAudit,
  auditing,
  index,
}) {
  const status = getStatus(website);

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ delay: index * 0.07, duration: 0.35 }}
      whileHover={{ y: -5 }}
      className="group relative overflow-hidden rounded-2xl border border-white/[0.08] bg-[#101422] p-5 transition-colors hover:border-violet-400/30 sm:p-6"
    >
      <div className="pointer-events-none absolute -right-16 -top-16 h-40 w-40 rounded-full bg-violet-500/[0.06] blur-3xl transition-all group-hover:bg-violet-500/[0.13]" />

      <div className="relative">
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-violet-400/15 bg-violet-500/10 text-violet-300">
              <Globe size={23} />
            </div>

            <div className="min-w-0">
              <h3 className="truncate font-semibold text-white">
                {website.name || website.hostname}
              </h3>

              <p className="mt-1 truncate text-xs text-slate-500">
                {website.hostname}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onDelete(website)}
            aria-label={`Delete ${website.hostname}`}
            className="rounded-xl border border-white/[0.07] p-2 text-slate-500 transition hover:border-red-400/20 hover:bg-red-400/10 hover:text-red-300"
          >
            <Trash2 size={16} />
          </button>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-medium ${status.color}`}
          >
            <span className="h-1.5 w-1.5 rounded-full bg-current" />
            {status.label}
          </span>

          <a
            href={website.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-violet-300 transition hover:text-violet-200"
          >
            Visit website
            <ExternalLink size={13} />
          </a>
        </div>

        <div className="my-5 h-px bg-white/[0.06]" />

        <div className="grid grid-cols-2 gap-3">
          <div>
            <div className="mb-2 flex items-center gap-1.5 text-[11px] text-slate-500">
              <CalendarDays size={13} />
              Added
            </div>

            <p className="text-xs font-medium text-slate-300">
              {formatDate(website.createdAt)}
            </p>
          </div>

          <div>
            <div className="mb-2 flex items-center gap-1.5 text-[11px] text-slate-500">
              <Clock3 size={13} />
              Last audit
            </div>

            <p className="text-xs font-medium text-slate-300">
              {formatDate(website.lastRunAt)}
            </p>
          </div>
        </div>

        <div className="mt-5 flex items-center justify-between rounded-xl bg-white/[0.025] px-3 py-3">
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <Activity size={14} />
            Monitoring schedule
          </div>

          <span className="text-xs font-semibold text-slate-300">
            {website.scheduleMinutes === 15
              ? 'Every 15 min'
              : website.scheduleMinutes === 60
                ? 'Hourly'
                : 'Daily'}
          </span>
        </div>

        <button
          type="button"
          onClick={() => onRunAudit(website)}
          disabled={auditing || website.lastAuditStatus === 'running'}
          className="mt-4 flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 text-sm font-semibold text-white shadow-lg shadow-violet-900/20 transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {auditing ? (
            <>
              <LoaderCircle size={16} className="animate-spin" />
              Analyzing website...
            </>
          ) : (
            <>
              <Search size={16} />
              Run SEO audit
            </>
          )}
        </button>
      </div>
    </motion.article>
  );
}
