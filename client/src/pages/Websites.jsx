import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import {
  Globe,
  Plus,
  Search,
  RefreshCw,
  AlertCircle,
  LoaderCircle,
  Trash2,
  X,
} from "lucide-react";

import api from "../api/axios";
import WebsiteCard from "../components/dashboard/WebsiteCard";
import AddWebsiteModal from "../components/dashboard/AddWebsiteModal";

export default function Websites() {
  const [websites, setWebsites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const navigate = useNavigate();
  const [auditingWebsiteId, setAuditingWebsiteId] = useState(null);

  const loadWebsites = useCallback(async (showRefresh = false) => {
    try {
      if (showRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const response = await api.get("/websites");

      setWebsites(response.data.websites || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load websites. Please try again.",
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadWebsites();
  }, [loadWebsites]);

  const handleAddWebsite = async (details) => {
    try {
      setSubmitting(true);
      setSubmitError("");

      await api.post("/websites", details);

      setModalOpen(false);

      await loadWebsites(true);
    } catch (err) {
      setSubmitError(
        err.response?.data?.message ||
          "Something went wrong while adding your website.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleRunAudit = async (website) => {
    try {
      setAuditingWebsiteId(website._id);
      setError('');

      const response = await api.post('/audits', {
        websiteId: website._id,
      });

      const audit = response.data.audit;

      setWebsites((current) =>
        current.map((item) =>
          item._id === website._id
            ? {
                ...item,
                lastAuditStatus: 'completed',
                lastRunAt: audit.completedAt,
              }
            : item
        )
      );

      navigate(`/audits/${audit.id}`);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to complete the SEO audit. Please try again.'
      );

      loadWebsites(true);
    } finally {
      setAuditingWebsiteId(null);
    }
  };

  const handleDeleteWebsite = async () => {
    if (!deleteTarget) return;

    try {
      setDeleting(true);

      await api.delete(`/websites/${deleteTarget._id}`);

      setWebsites((current) =>
        current.filter((website) => website._id !== deleteTarget._id),
      );

      setDeleteTarget(null);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to delete this website.");
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  const filteredWebsites = websites.filter((website) => {
    const query = search.toLowerCase();

    return (
      website.hostname?.toLowerCase().includes(query) ||
      website.name?.toLowerCase().includes(query)
    );
  });

  const auditedCount = websites.filter(
    (website) => website.lastAuditStatus === "completed",
  ).length;
  const failedCount = websites.filter(
    (website) => website.lastAuditStatus === "failed",
  ).length;

  return (
    <div>
      {/* Header toolbar */}
      <div className="flex flex-col justify-between gap-3 border-b border-neutral-800 px-6 py-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-base font-semibold text-white">Websites</h1>
          <p className="mt-0.5 text-xs text-neutral-500">
            Monitored domains and on-demand audit controls
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setSubmitError("");
            setModalOpen(true);
          }}
          className="ws-primary inline-flex h-8 w-fit items-center gap-1.5 rounded px-3 text-xs font-medium"
        >
          <Plus size={13} />
          Add website
        </button>
      </div>

      {/* Edge-to-edge counters */}
      <div className="grid divide-y divide-neutral-800 border-b border-neutral-800 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
        <div className="px-6 py-4">
          <p className="text-xs text-neutral-500">Total domains</p>
          <p className="mt-1.5 text-2xl font-semibold tabular-nums text-white">
            {loading ? "—" : websites.length}
          </p>
        </div>

        <div className="px-6 py-4">
          <p className="text-xs text-neutral-500">Audit completed</p>
          <p className="mt-1.5 text-2xl font-semibold tabular-nums text-white">
            {loading ? "—" : auditedCount}
          </p>
        </div>

        <div className="px-6 py-4">
          <p className="text-xs text-neutral-500">Failed</p>
          <p className="mt-1.5 text-2xl font-semibold tabular-nums text-white">
            {loading ? "—" : failedCount}
          </p>
        </div>
      </div>

      {/* Search toolbar */}
      <div className="flex flex-col gap-2.5 border-b border-neutral-800 px-6 py-3 sm:flex-row sm:items-center">
        <div className="flex h-8 flex-1 items-center gap-2 rounded border border-neutral-800 bg-[#121212] px-3 transition focus-within:border-neutral-600">
          <Search size={13} className="text-neutral-500" />

          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter by hostname or name..."
            className="w-full bg-transparent text-xs text-white outline-none placeholder:text-neutral-600"
          />

          {search && (
            <button
              type="button"
              onClick={() => setSearch("")}
              aria-label="Clear search"
              className="text-neutral-500 hover:text-white"
            >
              <X size={13} />
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={() => loadWebsites(true)}
          disabled={loading || refreshing}
          className="ws-secondary flex h-8 items-center justify-center gap-1.5 rounded px-3 text-xs font-medium"
        >
          <RefreshCw size={12} className={refreshing ? "animate-spin" : ""} />
          Refresh
        </button>
      </div>

      {/* Error */}
      {error && (
        <div className="flex items-center gap-2.5 border-b border-neutral-800 bg-red-950/30 px-6 py-3 text-xs text-red-300">
          <AlertCircle size={14} />
          <span className="flex-1">{error}</span>
          <button
            type="button"
            onClick={() => loadWebsites(true)}
            className="font-medium underline hover:text-white"
          >
            Retry
          </button>
        </div>
      )}

      {/* Hairline 1px grid of domains */}
      {loading ? (
        <div className="grid gap-px border-b border-neutral-800 bg-neutral-800 md:grid-cols-2 xl:grid-cols-3">
          {[1, 2, 3].map((item) => (
            <div key={item} className="h-44 animate-pulse bg-[#0a0a0a]" />
          ))}
        </div>
      ) : filteredWebsites.length > 0 ? (
        <div className="grid gap-px border-b border-neutral-800 bg-neutral-800 md:grid-cols-2 xl:grid-cols-3">
          {filteredWebsites.map((website) => (
            <WebsiteCard
              key={website._id}
              website={website}
              onDelete={setDeleteTarget}
              onRunAudit={handleRunAudit}
              auditing={auditingWebsiteId === website._id}
            />
          ))}
        </div>
      ) : (
        <div className="flex min-h-[260px] flex-col items-center justify-center border-b border-neutral-800 px-6 text-center">
          <Globe className="text-neutral-600" size={20} />

          <h2 className="mt-3 text-sm font-medium text-white">
            {search ? "No matching websites" : "No websites configured"}
          </h2>

          <p className="mt-1 max-w-sm text-xs text-neutral-500">
            {search
              ? "Try searching with another domain or website name."
              : "Add your first website to begin running SEO audits."}
          </p>

          {!search && (
            <button
              type="button"
              onClick={() => {
                setSubmitError("");
                setModalOpen(true);
              }}
              className="ws-primary mt-4 inline-flex h-8 items-center gap-1.5 rounded px-3 text-xs font-medium"
            >
              <Plus size={13} />
              Add website
            </button>
          )}
        </div>
      )}

      {/* Add modal */}
      <AddWebsiteModal
        open={modalOpen}
        onClose={() => {
          if (!submitting) setModalOpen(false);
        }}
        onSubmit={handleAddWebsite}
        submitting={submitting}
        error={submitError}
      />

      {/* Delete confirmation */}
      <AnimatePresence>
        {deleteTarget && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
            <motion.button
              type="button"
              aria-label="Close delete confirmation"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => !deleting && setDeleteTarget(null)}
              className="absolute inset-0 cursor-default bg-black/75"
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              transition={{ duration: 0.12 }}
              className="relative w-full max-w-sm rounded-md border border-neutral-800 bg-[#0e0e0e] p-5 shadow-2xl"
            >
              <h2 className="text-sm font-semibold text-white">Delete website</h2>

              <p className="mt-2 break-all text-xs leading-5 text-neutral-400">
                Remove{" "}
                <span className="font-mono text-white">
                  {deleteTarget.hostname}
                </span>{" "}
                from your workspace? This does not affect your live website.
              </p>

              <div className="mt-5 flex justify-end gap-2">
                <button
                  type="button"
                  disabled={deleting}
                  onClick={() => setDeleteTarget(null)}
                  className="ws-secondary h-8 rounded px-3 text-xs font-medium"
                >
                  Cancel
                </button>

                <button
                  type="button"
                  disabled={deleting}
                  onClick={handleDeleteWebsite}
                  className="inline-flex h-8 items-center gap-1.5 rounded bg-red-600 px-3 text-xs font-medium text-white transition hover:bg-red-500 disabled:opacity-50"
                >
                  {deleting ? (
                    <LoaderCircle size={13} className="animate-spin" />
                  ) : (
                    <Trash2 size={12} />
                  )}
                  Delete
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
