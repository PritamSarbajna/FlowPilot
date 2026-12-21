import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Globe, Plus, Activity } from 'lucide-react';

import api from '../api/axios';

function formatDate(date) {
  if (!date) return '—';
  return new Intl.DateTimeFormat('en', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date(date));
}

function formatSchedule(minutes) {
  if (minutes === 15) return 'Every 15 min';
  if (minutes === 60) return 'Hourly';
  return 'Daily';
}

export default function Overview() {
  const [websites, setWebsites] = useState([]);
  const [websiteCount, setWebsiteCount] = useState(null);
  const [audits, setAudits] = useState([]);
  const [auditsLoaded, setAuditsLoaded] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    const loadData = async () => {
      const [websitesRes, auditsRes] = await Promise.allSettled([
        api.get('/websites'),
        api.get('/audits?page=1&limit=10'),
      ]);

      if (!active) return;

      if (websitesRes.status === 'fulfilled') {
        setWebsiteCount(websitesRes.value.data.count);
        setWebsites(websitesRes.value.data.websites || []);
      } else {
        setError('Unable to load your website information.');
      }

      if (auditsRes.status === 'fulfilled') {
        setAudits(auditsRes.value.data.audits || []);
        setAuditsLoaded(true);
      } else {
        setAuditsLoaded(true);
      }
    };

    loadData();

    return () => {
      active = false;
    };
  }, []);

  const completedAudits = audits.filter((a) => a.status === 'completed');
  const latestCompleted = completedAudits.find((a) => typeof a.score === 'number') || null;

  return (
    <div>
      {/* Header */}
      <div className="flex flex-col justify-between gap-3 border-b border-neutral-800 px-6 py-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-base font-semibold text-white">Overview</h1>
          <p className="mt-0.5 text-xs text-neutral-500">
            Monitored domains and recent SEO audit activity
          </p>
        </div>

        <Link
          to="/websites"
          className="ws-primary inline-flex h-8 w-fit items-center gap-1.5 rounded px-3 text-xs font-medium"
        >
          <Plus size={13} />
          Add website
        </Link>
      </div>

      {error && (
        <div className="border-b border-neutral-800 bg-red-950/30 px-6 py-3 text-xs text-red-300">
          {error}
        </div>
      )}

      {/* Edge-to-edge metric strip */}
      <div className="grid divide-y divide-neutral-800 border-b border-neutral-800 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
        <div className="px-6 py-4">
          <p className="text-xs text-neutral-500">Websites</p>
          <p className="mt-1.5 text-2xl font-semibold tracking-tight tabular-nums text-white">
            {websiteCount === null ? '—' : websiteCount}
          </p>
        </div>

        <div className="px-6 py-4">
          <p className="text-xs text-neutral-500">Completed audits</p>
          <p className="mt-1.5 text-2xl font-semibold tracking-tight tabular-nums text-white">
            {!auditsLoaded ? '—' : completedAudits.length}
          </p>
        </div>

        <div className="px-6 py-4">
          <p className="text-xs text-neutral-500">Latest SEO score</p>
          <div className="mt-1.5 flex items-baseline gap-2">
            <span className="text-2xl font-semibold tracking-tight tabular-nums text-white">
              {!auditsLoaded
                ? '—'
                : latestCompleted
                  ? `${latestCompleted.score}/100`
                  : '—'}
            </span>
            {latestCompleted?.websiteId?.hostname && (
              <span className="truncate font-mono text-xs text-neutral-500">
                {latestCompleted.websiteId.hostname}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Edge-to-edge 2-pane split */}
      <div className="grid divide-y divide-neutral-800 border-b border-neutral-800 lg:grid-cols-2 lg:divide-x lg:divide-y-0">
        {/* Websites pane */}
        <section className="min-w-0">
          <div className="flex items-center justify-between border-b border-neutral-800 px-6 py-3">
            <h2 className="text-xs font-medium text-neutral-300">Monitored websites</h2>
            <Link
              to="/websites"
              className="inline-flex items-center gap-1 text-xs text-neutral-500 transition hover:text-white"
            >
              Manage <ArrowRight size={12} />
            </Link>
          </div>

          {websites.length === 0 ? (
            <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
              <Globe className="text-neutral-600" size={20} />
              <p className="mt-2.5 text-xs font-medium text-neutral-300">
                No websites connected
              </p>
              <Link
                to="/websites"
                className="ws-secondary mt-3 inline-flex h-7 items-center gap-1 rounded px-2.5 text-xs font-medium"
              >
                <Plus size={12} /> Add website
              </Link>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-neutral-800/80 text-neutral-500">
                    <th className="px-6 py-2.5 font-medium">Domain</th>
                    <th className="px-4 py-2.5 font-medium">Schedule</th>
                    <th className="px-6 py-2.5 text-right font-medium">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-800/70">
                  {websites.slice(0, 6).map((site) => (
                    <tr key={site._id} className="transition hover:bg-neutral-900/50">
                      <td className="px-6 py-3">
                        <p className="max-w-44 truncate font-medium text-neutral-200">
                          {site.name || site.hostname}
                        </p>
                        <p className="max-w-44 truncate font-mono text-[11px] text-neutral-500">
                          {site.hostname}
                        </p>
                      </td>
                      <td className="px-4 py-3 text-neutral-400">
                        {formatSchedule(site.scheduleMinutes)}
                      </td>
                      <td className="px-6 py-3 text-right">
                        <span className="inline-flex items-center gap-1.5 capitalize text-neutral-300">
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${
                              site.lastAuditStatus === 'completed'
                                ? 'bg-emerald-500'
                                : site.lastAuditStatus === 'failed'
                                  ? 'bg-red-500'
                                  : 'bg-neutral-600'
                            }`}
                          />
                          {site.lastAuditStatus || 'Idle'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* Recent audits pane */}
        <section className="min-w-0">
          <div className="flex items-center justify-between border-b border-neutral-800 px-6 py-3">
            <h2 className="text-xs font-medium text-neutral-300">Recent audits</h2>
            <Link
              to="/audits"
              className="inline-flex items-center gap-1 text-xs text-neutral-500 transition hover:text-white"
            >
              View all <ArrowRight size={12} />
            </Link>
          </div>

          {audits.length === 0 ? (
            <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
              <Activity className="text-neutral-600" size={20} />
              <p className="mt-2.5 text-xs font-medium text-neutral-300">
                No audits executed yet
              </p>
              <p className="mt-1 text-xs text-neutral-500">
                Run a scan from Websites to view diagnostic reports.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-neutral-800/70">
              {audits.slice(0, 6).map((audit) => (
                <Link
                  key={audit._id}
                  to={`/audits/${audit._id}`}
                  className="flex items-center justify-between gap-4 px-6 py-3 transition hover:bg-neutral-900/50"
                >
                  <div className="min-w-0">
                    <p className="truncate text-xs font-medium text-neutral-200">
                      {audit.websiteId?.name || audit.websiteId?.hostname || 'Website'}
                    </p>
                    <p className="mt-0.5 text-[11px] text-neutral-500">
                      {formatDate(audit.createdAt)} · <span className="capitalize">{audit.status}</span>
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-2.5">
                    <span className="font-mono text-xs font-medium text-neutral-200">
                      {typeof audit.score === 'number' ? `${audit.score}/100` : '—'}
                    </span>
                    <ArrowRight size={12} className="text-neutral-600" />
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
