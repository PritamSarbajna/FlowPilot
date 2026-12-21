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
import { trackPointer } from '../../utils/spotlight';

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
      color: 'text-[#7fabff] bg-[#2f7bff]/15 border-[#2f7bff]/30',
    };
  }

  if (website.lastAuditStatus === 'failed') {
    return {
      label: 'Audit failed',
      color: 'text-rose-300 bg-rose-500/10 border-rose-500/25',
    };
  }

  return {
    label: 'Not audited',
    color: 'text-[#8b93a3] bg-white/[0.04] border-white/[0.08]',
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
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ delay: index * 0.06, duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      whileHover={{ y: -5 }}
      onMouseMove={trackPointer}
      className="spot cosmic-card trace-line group relative overflow-hidden rounded-2xl p-5 sm:p-6"
    >
      <div className="pointer-events-none absolute -right-16 -top-16 h-40 w-40 rounded-full bg-[#2f7bff]/[0.08] blur-3xl transition-all group-hover:bg-[#2f7bff]/[0.18]" />

      <div className="relative">
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <div className="rim flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-[#7fabff]">
              <Globe size={22} />
            </div>

            <div className="min-w-0">
              <h3 className="truncate font-semibold text-white">
                {website.name || website.hostname}
              </h3>

              <p className="mt-1 truncate text-xs text-[#8b93a3]">
                {website.hostname}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onDelete(website)}
            aria-label={`Delete ${website.hostname}`}
            className="rounded-xl border border-white/[0.08] p-2 text-slate-500 transition hover:border-rose-400/30 hover:bg-rose-500/10 hover:text-rose-300"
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
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#7fabff] transition hover:text-[#ffc06a]"
          >
            Visit website
            <ExternalLink size={13} />
          </a>
        </div>

        <div className="my-5 h-px bg-white/[0.07]" />

        <div className="grid grid-cols-2 gap-3">
          <div>
            <div className="mb-2 flex items-center gap-1.5 text-[11px] text-[#8b93a3]">
              <CalendarDays size={13} />
              Added
            </div>

            <p className="text-xs font-medium text-slate-200">
              {formatDate(website.createdAt)}
            </p>
          </div>

          <div>
            <div className="mb-2 flex items-center gap-1.5 text-[11px] text-[#8b93a3]">
              <Clock3 size={13} />
              Last audit
            </div>

            <p className="text-xs font-medium text-slate-200">
              {formatDate(website.lastRunAt)}
            </p>
          </div>
        </div>

        <div className="mt-5 flex items-center justify-between rounded-xl border border-white/[0.06] bg-white/[0.025] px-3 py-3">
          <div className="flex items-center gap-2 text-xs text-[#8b93a3]">
            <Activity size={14} className="text-[#ffc06a]" />
            Monitoring schedule
          </div>

          <span className="text-xs font-semibold text-slate-200">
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
          className="rim mt-4 flex h-11 w-full items-center justify-center gap-2 rounded-xl text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60"
        >
          {auditing ? (
            <>
              <LoaderCircle size={16} className="animate-spin text-[#ffc06a]" />
              Analyzing website...
            </>
          ) : (
            <>
              <Search size={16} className="text-[#7fabff]" />
              Run SEO audit
            </>
          )}
        </button>
      </div>
    </motion.article>
  );
}
