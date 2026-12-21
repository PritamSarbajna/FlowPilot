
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

function Score({ value }) {
  if (typeof value !== 'number') {
    return <span className="text-sm text-slate-500">No score</span>;
  }

  const color =
    value >= 90
      ? 'text-emerald-300'
      : value >= 75
        ? 'text-blue-300'
        : value >= 50
          ? 'text-amber-300'
          : 'text-red-300';

  return (
    <div className="flex items-center gap-2">
      <span className={`text-2xl font-bold ${color}`}>{value}</span>
      <span className="text-xs text-slate-500">/100</span>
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
      <div className="mb-9 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div>
          <div className="mb-3 flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-violet-400 shadow-[0_0_12px_#a78bfa]" />
            <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-violet-300">
              SEO intelligence
            </span>
          </div>

          <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Audit history.
          </h1>

          <p className="mt-3 text-sm text-slate-400">
            Review your website scans, scores and SEO findings.
          </p>
        </div>

        <button
          onClick={() => loadAudits(true)}
          disabled={loading || refreshing}
          className="flex h-11 items-center justify-center gap-2 rounded-xl border border-white/[0.08] bg-[#101422] px-5 text-sm text-slate-300 transition hover:bg-white/[0.05] disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            className={refreshing ? 'animate-spin' : ''}
          />
          Refresh
        </button>
      </div>

      <div className="mb-6 grid gap-4 sm:grid-cols-2">
        <div className="flex items-center gap-4 rounded-2xl border border-white/[0.07] bg-[#101422] p-5">
          <div className="rounded-xl bg-violet-500/10 p-3 text-violet-300">
            <Activity size={22} />
          </div>

          <div>
            <p className="text-xs text-slate-500">Total audits</p>
            <p className="mt-1 text-2xl font-bold text-white">
              {loading ? '—' : audits.length}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4 rounded-2xl border border-white/[0.07] bg-[#101422] p-5">
          <div className="rounded-xl bg-emerald-500/10 p-3 text-emerald-300">
            <Search size={22} />
          </div>

          <div>
            <p className="text-xs text-slate-500">Completed audits</p>
            <p className="mt-1 text-2xl font-bold text-white">
              {loading
                ? '—'
                : audits.filter((audit) => audit.status === 'completed').length}
            </p>
          </div>
        </div>
      </div>

      {error && (
        <div className="mb-6 flex items-center gap-3 rounded-xl border border-red-400/20 bg-red-400/[0.06] p-4 text-sm text-red-300">
          <AlertCircle size={18} />
          <span className="flex-1">{error}</span>
          <button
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
              className="h-28 animate-pulse rounded-2xl border border-white/[0.06] bg-[#101422]"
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
              transition={{ delay: index * 0.04 }}
              whileHover={{ x: 4 }}
              className="rounded-2xl border border-white/[0.07] bg-[#101422] p-5 transition hover:border-violet-400/25"
            >
              <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
                <div className="min-w-0">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-violet-500/10 text-violet-300">
                      <Globe size={20} />
                    </div>

                    <div className="min-w-0">
                      <h3 className="truncate font-semibold text-white">
                        {audit.websiteId?.name ||
                          audit.websiteId?.hostname ||
                          'Website'}
                      </h3>
                      <p className="mt-1 truncate text-xs text-slate-500">
                        {audit.websiteId?.hostname ||
                          audit.websiteId?.url ||
                          'Website information unavailable'}
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 flex items-center gap-2 text-xs text-slate-500">
                    <CalendarDays size={13} />
                    {formatDate(audit.createdAt)}
                    <span className="mx-1">·</span>
                    <span
                      className={
                        audit.status === 'completed'
                          ? 'text-emerald-300'
                          : audit.status === 'failed'
                            ? 'text-red-300'
                            : 'text-blue-300'
                      }
                    >
                      {audit.status}
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-5 sm:justify-end">
                  <div>
                    <p className="mb-1 text-[10px] uppercase tracking-wider text-slate-500">
                      SEO score
                    </p>
                    <Score value={audit.score} />
                  </div>

                  <Link
                    to={`/audits/${audit._id}`}
                    className="flex h-10 items-center gap-2 rounded-xl border border-white/10 px-3 text-xs font-semibold text-slate-300 transition hover:border-violet-400/30 hover:text-white"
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
          className="flex min-h-[350px] flex-col items-center justify-center rounded-2xl border border-dashed border-white/10 bg-[#101422]/50 px-6 text-center"
        >
          <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl border border-violet-400/15 bg-violet-500/10 text-violet-300">
            <Activity size={28} />
          </div>

          <h2 className="text-xl font-semibold text-white">
            No audits yet
          </h2>

          <p className="mt-3 max-w-md text-sm leading-6 text-slate-500">
            Run your first SEO audit from the Websites page to see your
            website performance and recommendations here.
          </p>

          <Link
            to="/websites"
            className="mt-7 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:brightness-110"
          >
            Go to websites
          </Link>
        </motion.div>
      )}
    </div>
  );
}
