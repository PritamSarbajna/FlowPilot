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
  Sparkles,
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

  return (
    <div>
      {/* Page heading */}
      <div className="mb-9 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div>
          <div className="mb-3 flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-violet-400 shadow-[0_0_12px_#a78bfa]" />
            <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-violet-300">
              Website management
            </span>
          </div>

          <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Your websites.
          </h1>

          <p className="mt-3 text-sm text-slate-400">
            Manage your domains and prepare them for SEO monitoring.
          </p>
        </div>

        <button
          onClick={() => {
            setSubmitError("");
            setModalOpen(true);
          }}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-5 text-sm font-semibold text-white shadow-lg shadow-violet-900/30 transition hover:brightness-110"
        >
          <Plus size={17} />
          Add website
        </button>
      </div>

      {/* Summary */}
      <div className="mb-7 grid gap-4 sm:grid-cols-2">
        <div className="flex items-center gap-4 rounded-2xl border border-white/[0.07] bg-[#101422] p-5">
          <div className="rounded-xl bg-violet-500/10 p-3 text-violet-300">
            <Globe size={22} />
          </div>

          <div>
            <p className="text-xs text-slate-500">Total websites</p>
            <p className="mt-1 text-2xl font-bold text-white">
              {loading ? "—" : websites.length}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4 rounded-2xl border border-white/[0.07] bg-[#101422] p-5">
          <div className="rounded-xl bg-blue-500/10 p-3 text-blue-300">
            <Sparkles size={22} />
          </div>

          <div>
            <p className="text-xs text-slate-500">SEO audits</p>
            <p className="mt-1 text-2xl font-bold text-white">—</p>
            <p className="text-[10px] text-slate-500">
              Audit engine coming soon
            </p>
          </div>
        </div>
      </div>

      {/* Search and refresh */}
      <div className="mb-6 flex flex-col gap-3 sm:flex-row">
        <div className="flex h-12 flex-1 items-center gap-3 rounded-xl border border-white/[0.08] bg-[#101422] px-4 focus-within:border-violet-400/40">
          <Search size={17} className="text-slate-500" />

          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search your websites..."
            className="w-full bg-transparent text-sm text-white outline-none placeholder:text-slate-600"
          />

          {search && (
            <button
              onClick={() => setSearch("")}
              className="text-slate-500 hover:text-white"
            >
              <X size={16} />
            </button>
          )}
        </div>

        <button
          onClick={() => loadWebsites(true)}
          disabled={loading || refreshing}
          className="flex h-12 items-center justify-center gap-2 rounded-xl border border-white/[0.08] bg-[#101422] px-5 text-sm text-slate-300 transition hover:bg-white/[0.05] disabled:opacity-50"
        >
          <RefreshCw size={16} className={refreshing ? "animate-spin" : ""} />
          Refresh
        </button>
      </div>

      {/* Error */}
      {error && (
        <div className="mb-6 flex items-center gap-3 rounded-xl border border-red-400/20 bg-red-400/[0.06] p-4 text-sm text-red-300">
          <AlertCircle size={18} />
          <span className="flex-1">{error}</span>

          <button
            onClick={() => loadWebsites(true)}
            className="font-semibold hover:text-white"
          >
            Retry
          </button>
        </div>
      )}

      {/* Website cards */}
      {loading ? (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="h-[270px] animate-pulse rounded-2xl border border-white/[0.06] bg-[#101422]"
            />
          ))}
        </div>
      ) : filteredWebsites.length > 0 ? (
        <motion.div layout className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {filteredWebsites.map((website, index) => (
              <WebsiteCard
                key={website._id}
                website={website}
                index={index}
                onDelete={setDeleteTarget}
                onRunAudit={handleRunAudit}
                auditing={auditingWebsiteId === website._id}
                />
            ))}
          </AnimatePresence>
        </motion.div>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex min-h-[350px] flex-col items-center justify-center rounded-2xl border border-dashed border-white/10 bg-[#101422]/50 px-6 text-center"
        >
          <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl border border-violet-400/15 bg-violet-500/10 text-violet-300">
            <Globe size={29} />
          </div>

          <h2 className="text-xl font-semibold text-white">
            {search ? "No matching websites" : "Your workspace is waiting"}
          </h2>

          <p className="mt-3 max-w-md text-sm leading-6 text-slate-500">
            {search
              ? "Try searching with another domain or website name."
              : "Add your first website to start building your SEO intelligence workspace."}
          </p>

          {!search && (
            <button
              onClick={() => {
                setSubmitError("");
                setModalOpen(true);
              }}
              className="mt-7 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:brightness-110"
            >
              <Plus size={17} />
              Add your first website
            </button>
          )}
        </motion.div>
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
              className="absolute inset-0 cursor-default bg-black/75 backdrop-blur-sm"
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96 }}
              className="relative w-full max-w-sm rounded-2xl border border-white/10 bg-[#111625] p-6 shadow-2xl"
            >
              <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-red-400/10 text-red-300">
                <Trash2 size={22} />
              </div>

              <h2 className="text-lg font-semibold text-white">
                Delete this website?
              </h2>

              <p className="mt-2 break-all text-sm leading-6 text-slate-400">
                You're about to remove{" "}
                <span className="font-medium text-white">
                  {deleteTarget.hostname}
                </span>{" "}
                from your workspace.
              </p>

              <p className="mt-2 text-xs text-slate-500">
                This removes the website record. It does not delete the actual
                website.
              </p>

              <div className="mt-7 flex gap-3">
                <button
                  disabled={deleting}
                  onClick={() => setDeleteTarget(null)}
                  className="h-11 flex-1 rounded-xl border border-white/10 text-sm font-medium text-slate-300 hover:bg-white/5 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  disabled={deleting}
                  onClick={handleDeleteWebsite}
                  className="flex h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-red-500 text-sm font-semibold text-white transition hover:bg-red-400 disabled:opacity-50"
                >
                  {deleting ? (
                    <LoaderCircle size={16} className="animate-spin" />
                  ) : (
                    <Trash2 size={15} />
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
