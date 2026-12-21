import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  Activity,
  ArrowRight,
  CalendarDays,
  Globe,
  RefreshCw,
  Search,
  AlertCircle,
} from 'lucide-react';

import api from '../api/axios';
import { PageHeader, SpotCard } from '../components/ui/CosmicUI';
import { trackPointer } from '../utils/spotlight';

function Score({ value }) {
  if (typeof value !== 'number') {
    return <span className="text-sm text-slate-500">No score</span>;
  }

  const color =
    value >= 90
      ? 'text-emerald-300'
      : value >= 75
        ? 'text-[#7fabff]'
        : value >= 50
          ? 'text-[#ffc06a]'
          : 'text-rose-300';

  return (
    <div className="flex items-center gap-2">
      <span className={`text-2xl font-bold ${color}`}>{value}</span>
      <span className="text-xs text-[#8b93a3]">/100</span>
    </div>
  );
}

function formatDate(date) {
  if (!date) return 'Unknown date';

  return new Intl.DateTimeFormat('en', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(date));
}

export default function Audits() {
  const [audits, setAudits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const loadAudits = async (refresh = false) => {
    try {
      refresh ? setRefreshing(true) : setLoading(true);
      setError('');

      const response = await api.get('/audits?page=1&limit=50');

      setAudits(response.data.audits || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to load audit history.'
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadAudits();
  }, []);

  return (
    <div>
      <PageHeader
        eyebrow="SEO intelligence"
        title="Audit history."
        description="Review your website scans, category scores, and actionable SEO findings."
        action={
          <button
            type="button"
            onClick={() => loadAudits(true)}
            disabled={loading || refreshing}
            className="flex h-11 items-center justify-center gap-2 rounded-xl border border-white/10 bg-[#070a10] px-5 text-sm text-slate-300 transition hover:border-white/25 hover:bg-white/[0.04] disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={refreshing ? 'animate-spin text-[#4d8dff]' : ''}
            />
            Refresh
          </button>
        }
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-2">
        <SpotCard delay={0} className="trace-line flex items-center gap-4 p-5">
          <div className="rim rounded-xl p-3 text-[#7fabff]">
            <Activity size={22} />
          </div>

          <div>
            <p className="text-xs text-[#8b93a3]">Total audits</p>
            <p className="mt-1 text-2xl font-bold text-white">
              {loading ? '—' : audits.length}
            </p>
          </div>
        </SpotCard>

        <SpotCard delay={0.08} className="trace-line flex items-center gap-4 p-5">
          <div className="rim rounded-xl p-3 text-[#ffc06a]">
            <Search size={22} />
          </div>

          <div>
            <p className="text-xs text-[#8b93a3]">Completed audits</p>
            <p className="mt-1 text-2xl font-bold text-white">
              {loading
                ? '—'
                : audits.filter((audit) => audit.status === 'completed').length}
            </p>
          </div>
        </SpotCard>
      </div>

      {error && (
        <div className="mb-6 flex items-center gap-3 rounded-xl border border-rose-400/25 bg-rose-500/[0.08] p-4 text-sm text-rose-300">
          <AlertCircle size={18} />
          <span className="flex-1">{error}</span>
          <button
            type="button"
            onClick={() => loadAudits(true)}
            className="font-semibold hover:text-white"
          >
            Retry
          </button>
        </div>
      )}

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="cosmic-card h-28 animate-pulse rounded-2xl"
            />
          ))}
        </div>
      ) : audits.length > 0 ? (
        <div className="space-y-3">
          {audits.map((audit, index) => (
            <motion.div
              key={audit._id}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: Math.min(index * 0.04, 0.3), duration: 0.35 }}
              whileHover={{ x: 4 }}
              onMouseMove={trackPointer}
              className="spot cosmic-card trace-line rounded-2xl p-5"
            >
              <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
                <div className="min-w-0">
                  <div className="flex items-center gap-3">
                    <div className="rim flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-[#7fabff]">
                      <Globe size={20} />
                    </div>

                    <div className="min-w-0">
                      <h3 className="truncate font-semibold text-white">
                        {audit.websiteId?.name ||
                          audit.websiteId?.hostname ||
                          'Website'}
                      </h3>
                      <p className="mt-1 truncate text-xs text-[#8b93a3]">
                        {audit.websiteId?.hostname ||
                          audit.websiteId?.url ||
                          'Website information unavailable'}
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 flex items-center gap-2 text-xs text-[#8b93a3]">
                    <CalendarDays size={13} />
                    {formatDate(audit.createdAt)}
                    <span className="mx-1">·</span>
                    <span
                      className={
                        audit.status === 'completed'
                          ? 'text-emerald-300'
                          : audit.status === 'failed'
                            ? 'text-rose-300'
                            : 'text-[#7fabff]'
                      }
                    >
                      {audit.status}
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-5 sm:justify-end">
                  <div>
                    <p className="mb-1 text-[10px] uppercase tracking-wider text-[#8b93a3]">
                      SEO score
                    </p>
                    <Score value={audit.score} />
                  </div>

                  <Link
                    to={`/audits/${audit._id}`}
                    className="rim flex h-10 items-center gap-2 rounded-xl px-4 text-xs font-semibold text-white"
                  >
                    View report
                    <ArrowRight size={14} />
                  </Link>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="cosmic-card flex min-h-[350px] flex-col items-center justify-center rounded-2xl border-dashed px-6 text-center"
        >
          <div className="rim mb-5 flex h-16 w-16 items-center justify-center rounded-2xl text-[#7fabff]">
            <Activity size={28} />
          </div>

          <h2 className="text-xl font-semibold text-white">
            No audits yet
          </h2>

          <p className="mt-3 max-w-md text-sm leading-6 text-[#8b93a3]">
            Run your first SEO audit from the Websites page to see your
            website performance and recommendations here.
          </p>

          <Link
            to="/websites"
            className="rim mt-7 rounded-xl px-5 py-3 text-sm font-semibold text-white"
          >
            Go to websites
          </Link>
        </motion.div>
      )}
    </div>
  );
}
