import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  RefreshCw,
  AlertCircle,
} from 'lucide-react';

import api from '../api/axios';

function formatDate(date) {
  if (!date) return '—';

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

  const completedCount = audits.filter((audit) => audit.status === 'completed').length;
  const failedCount = audits.filter((audit) => audit.status === 'failed').length;

  return (
    <div>
      {/* Header */}
      <div className="flex flex-col justify-between gap-3 border-b border-neutral-800 px-6 py-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-base font-semibold text-white">Audits</h1>
          <p className="mt-0.5 text-xs text-neutral-500">
            Execution history, SEO scores, and diagnostic reports
          </p>
        </div>

        <button
          type="button"
          onClick={() => loadAudits(true)}
          disabled={loading || refreshing}
          className="ws-secondary inline-flex h-8 w-fit items-center gap-1.5 rounded px-3 text-xs font-medium"
        >
          <RefreshCw size={12} className={refreshing ? 'animate-spin' : ''} />
          Refresh
        </button>
      </div>

      {/* Summary strip */}
      <div className="grid divide-y divide-neutral-800 border-b border-neutral-800 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
        <div className="px-6 py-4">
          <p className="text-xs text-neutral-500">Total audits</p>
          <p className="mt-1.5 text-2xl font-semibold tracking-tight tabular-nums text-white">
            {loading ? '—' : audits.length}
          </p>
        </div>

        <div className="px-6 py-4">
          <p className="text-xs text-neutral-500">Completed</p>
          <p className="mt-1.5 text-2xl font-semibold tracking-tight tabular-nums text-white">
            {loading ? '—' : completedCount}
          </p>
        </div>

        <div className="px-6 py-4">
          <p className="text-xs text-neutral-500">Failed</p>
          <p className="mt-1.5 text-2xl font-semibold tracking-tight tabular-nums text-white">
            {loading ? '—' : failedCount}
          </p>
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-2.5 border-b border-neutral-800 bg-red-950/30 px-6 py-3 text-xs text-red-300">
          <AlertCircle size={14} />
          <span className="flex-1">{error}</span>
          <button
            type="button"
            onClick={() => loadAudits(true)}
            className="font-medium underline hover:text-white"
          >
            Retry
          </button>
        </div>
      )}

      {loading ? (
        <div className="divide-y divide-neutral-800 border-b border-neutral-800">
          {[1, 2, 3, 4].map((item) => (
            <div key={item} className="h-14 animate-pulse bg-[#0a0a0a]" />
          ))}
        </div>
      ) : audits.length > 0 ? (
        <div className="border-b border-neutral-800">
          {/* Mobile rows (< md) */}
          <div className="divide-y divide-neutral-800/80 md:hidden">
            {audits.map((audit) => (
              <Link
                key={audit._id}
                to={`/audits/${audit._id}`}
                className="flex items-center justify-between gap-3 px-6 py-3.5 transition hover:bg-neutral-900/50"
              >
                <div className="min-w-0">
                  <p className="truncate text-xs font-medium text-white">
                    {audit.websiteId?.name || audit.websiteId?.hostname || 'Website'}
                  </p>
                  <p className="mt-0.5 truncate text-[11px] text-neutral-500">
                    {formatDate(audit.createdAt)} · <span className="capitalize">{audit.status}</span>
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <span className="font-mono text-xs font-medium text-neutral-200">
                    {typeof audit.score === 'number' ? `${audit.score}/100` : '—'}
                  </span>
                  <ArrowRight size={12} className="text-neutral-600" />
                </div>
              </Link>
            ))}
          </div>

          {/* Desktop table (>= md) */}
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full min-w-[680px] text-left text-xs">
              <thead>
                <tr className="border-b border-neutral-800 text-neutral-500">
                  <th className="px-6 py-2.5 font-medium">Website</th>
                  <th className="px-4 py-2.5 font-medium">Hostname</th>
                  <th className="px-4 py-2.5 font-medium">Status</th>
                  <th className="px-4 py-2.5 font-medium">Score</th>
                  <th className="px-4 py-2.5 font-medium">Executed</th>
                  <th className="px-6 py-2.5 text-right font-medium">Report</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-800/70">
                {audits.map((audit) => (
                  <tr key={audit._id} className="transition hover:bg-neutral-900/50">
                    <td className="px-6 py-3 font-medium text-neutral-200">
                      <span className="block max-w-44 truncate">
                        {audit.websiteId?.name || audit.websiteId?.hostname || 'Website'}
                      </span>
                    </td>

                    <td className="px-4 py-3 font-mono text-[11px] text-neutral-400">
                      <span className="block max-w-48 truncate">
                        {audit.websiteId?.hostname || audit.websiteId?.url || '—'}
                      </span>
                    </td>

                    <td className="px-4 py-3">
                      <span className="inline-flex items-center gap-1.5 capitalize text-neutral-300">
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${
                            audit.status === 'completed'
                              ? 'bg-emerald-500'
                              : audit.status === 'failed'
                                ? 'bg-red-500'
                                : 'bg-neutral-500'
                          }`}
                        />
                        {audit.status}
                      </span>
                    </td>

                    <td className="px-4 py-3 font-mono font-medium text-neutral-100">
                      {typeof audit.score === 'number' ? `${audit.score}/100` : '—'}
                    </td>

                    <td className="px-4 py-3 text-neutral-400">
                      {formatDate(audit.createdAt)}
                    </td>

                    <td className="px-6 py-3 text-right">
                      <Link
                        to={`/audits/${audit._id}`}
                        className="ws-secondary inline-flex h-7 items-center gap-1 rounded px-2.5 text-[11px] font-medium"
                      >
                        View
                        <ArrowRight size={11} />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="flex min-h-[260px] flex-col items-center justify-center border-b border-neutral-800 px-6 text-center">
          <Activity className="text-neutral-600" size={20} />
          <h2 className="mt-3 text-sm font-medium text-white">No audits yet</h2>
          <p className="mt-1 max-w-sm text-xs text-neutral-500">
            Run your first SEO audit from the Websites page to inspect results here.
          </p>
          <Link
            to="/websites"
            className="ws-primary mt-4 inline-flex h-8 items-center rounded px-3 text-xs font-medium"
          >
            Go to websites
          </Link>
        </div>
      )}
    </div>
  );
}
