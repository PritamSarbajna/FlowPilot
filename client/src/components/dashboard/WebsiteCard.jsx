import { motion } from 'motion/react';
import {
  ExternalLink,
  Trash2,
  Search,
  LoaderCircle,
} from 'lucide-react';
import { trackPointer } from '../../utils/spotlight';
import { CARD_VARIANTS, SPRING_SNAPPY } from '../../utils/motion';

function getStatus(website) {
  if (website.lastAuditStatus === 'completed') {
    return { label: 'Completed', dot: 'bg-emerald-400', text: 'text-slate-200', pulse: false };
  }

  if (website.lastAuditStatus === 'running' || website.lastAuditStatus === 'pending') {
    return { label: 'Running', dot: 'bg-[#ffc06a]', text: 'text-[#ffc06a]', pulse: true };
  }

  if (website.lastAuditStatus === 'failed') {
    return { label: 'Failed', dot: 'bg-rose-400', text: 'text-rose-300', pulse: false };
  }

  return { label: 'Not audited', dot: 'bg-[#4d8dff]', text: 'text-[#8b93a3]', pulse: false };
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
  index = 0,
  onDelete,
  onRunAudit,
  auditing,
}) {
  const status = getStatus(website);

  return (
    <motion.article
      layout
      custom={index}
      initial="hidden"
      animate="visible"
      exit={{ opacity: 0, scale: 0.94, transition: { duration: 0.18 } }}
      variants={CARD_VARIANTS}
      whileHover={{ y: -4 }}
      onMouseMove={trackPointer}
      className="spot ws-card trace-line flex flex-col justify-between rounded-xl p-5"
    >
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="truncate text-sm font-medium text-white">
              {website.name || website.hostname}
            </h3>
            <p className="mt-0.5 truncate font-mono text-xs text-[#7fabff]">
              {website.hostname}
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-1">
            <motion.a
              whileHover={{ scale: 1.15 }}
              whileTap={{ scale: 0.9 }}
              href={website.url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Visit ${website.hostname}`}
              className="rounded-lg p-1.5 text-[#8b93a3] transition hover:bg-white/[0.06] hover:text-white"
            >
              <ExternalLink size={13} />
            </motion.a>

            <motion.button
              type="button"
              whileHover={{ scale: 1.15 }}
              whileTap={{ scale: 0.9 }}
              onClick={() => onDelete(website)}
              aria-label={`Delete ${website.hostname}`}
              className="rounded-lg p-1.5 text-[#8b93a3] transition hover:bg-rose-500/10 hover:text-rose-400"
            >
              <Trash2 size={13} />
            </motion.button>
          </div>
        </div>

        <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2.5 border-t border-white/[0.07] pt-3.5 text-xs">
          <div>
            <dt className="text-[11px] text-[#8b93a3]">Status</dt>
            <dd className={`mt-0.5 inline-flex items-center gap-1.5 font-medium ${status.text}`}>
              {status.pulse ? (
                <motion.span
                  animate={{ scale: [1, 1.5, 1], opacity: [0.6, 1, 0.6] }}
                  transition={{ duration: 1.3, repeat: Infinity, ease: 'easeInOut' }}
                  className={`h-1.5 w-1.5 rounded-full ${status.dot}`}
                />
              ) : (
                <span className={`h-1.5 w-1.5 rounded-full ${status.dot}`} />
              )}
              {status.label}
            </dd>
          </div>

          <div>
            <dt className="text-[11px] text-[#8b93a3]">Schedule</dt>
            <dd className="mt-0.5 text-slate-200">
              {website.scheduleMinutes === 15
                ? 'Every 15 min'
                : website.scheduleMinutes === 60
                  ? 'Hourly'
                  : 'Daily'}
            </dd>
          </div>

          <div>
            <dt className="text-[11px] text-[#8b93a3]">Last audit</dt>
            <dd className="mt-0.5 text-slate-200">{formatDate(website.lastRunAt)}</dd>
          </div>

          <div>
            <dt className="text-[11px] text-[#8b93a3]">Added</dt>
            <dd className="mt-0.5 text-[#8b93a3]">{formatDate(website.createdAt)}</dd>
          </div>
        </dl>
      </div>

      <div className="mt-4 border-t border-white/[0.07] pt-3.5">
        <motion.button
          type="button"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.97 }}
          transition={SPRING_SNAPPY}
          onClick={() => onRunAudit(website)}
          disabled={auditing || website.lastAuditStatus === 'running'}
          className="ws-primary flex h-8 w-full items-center justify-center gap-1.5 rounded-lg text-xs font-medium"
        >
          {auditing ? (
            <>
              <LoaderCircle size={13} className="animate-spin" />
              Running audit...
            </>
          ) : (
            <>
              <Search size={12} />
              Run SEO audit
            </>
          )}
        </motion.button>
      </div>
    </motion.article>
  );
}
