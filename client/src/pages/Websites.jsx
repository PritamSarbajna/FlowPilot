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
  CheckCircle2,
  Crown,
  X,
} from "lucide-react";

import api from "../api/axios";
import WebsiteCard from "../components/dashboard/WebsiteCard";
import AddWebsiteModal from "../components/dashboard/AddWebsiteModal";
import UpgradePlanModal from "../components/billing/UpgradePlanModal";
import { AnimatedNumber } from "../components/ui/MotionPrimitives";
import { trackPointer } from "../utils/spotlight";
import { CARD_VARIANTS, EASE_OUT, SPRING_SNAPPY } from "../utils/motion";

export default function Websites() {
  const [websites, setWebsites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [submitLimitError, setSubmitLimitError] = useState(false);
  const [subscription, setSubscription] = useState(null);
  const [upgradeOpen, setUpgradeOpen] = useState(false);
  const [upgradeNotice, setUpgradeNotice] = useState("");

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

      const [websitesRes, subRes] = await Promise.all([
        api.get("/websites"),
        api.get("/subscriptions/me").catch(() => null),
      ]);

      setWebsites(websitesRes.data.websites || []);
      if (subRes?.data?.data) {
        setSubscription(subRes.data.data);
      }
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
    let active = true;

    const init = async () => {
      try {
        const [websitesRes, subRes] = await Promise.all([
          api.get("/websites"),
          api.get("/subscriptions/me").catch(() => null),
        ]);

        if (!active) return;

        setWebsites(websitesRes.data.websites || []);
        setError("");
        if (subRes?.data?.data) {
          setSubscription(subRes.data.data);
        }
      } catch (err) {
        if (!active) return;
        setError(
          err.response?.data?.message ||
            "Unable to load websites. Please try again.",
        );
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    init();

    return () => {
      active = false;
    };
  }, []);

  const handleAddWebsite = async (details) => {
    try {
      setSubmitting(true);
      setSubmitError("");
      setSubmitLimitError(false);

      await api.post("/websites", details);

      setModalOpen(false);

      await loadWebsites(true);
    } catch (err) {
      setSubmitError(
        err.response?.data?.message ||
          "Something went wrong while adding your website.",
      );
      setSubmitLimitError(err.response?.status === 403);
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

  const handleToggleActive = async (website) => {
    const nextActive = !website.isActive;
    const previousWebsites = websites;

    setError('');
    setWebsites((current) =>
      current.map((item) =>
        item._id === website._id ? { ...item, isActive: nextActive } : item
      )
    );

    try {
      const response = await api.patch(`/websites/${website._id}`, {
        isActive: nextActive,
      });

      setWebsites((current) =>
        current.map((item) =>
          item._id === website._id ? response.data.website : item
        )
      );
    } catch (err) {
      setWebsites(previousWebsites);
      setError(
        err.response?.data?.message || 'Unable to update monitoring status.'
      );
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
    <div className="space-y-5 p-4 sm:p-6">
      {/* Header toolbar */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.32, ease: EASE_OUT }}
        className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center"
      >
        <div>
          <h1 className="text-lg font-semibold tracking-tight text-white">Websites</h1>
          <p className="mt-0.5 text-xs text-[#8b93a3]">
            Monitored domains and on-demand audit controls
          </p>
        </div>

        <motion.button
          type="button"
          whileHover={{ scale: 1.04, y: -1 }}
          whileTap={{ scale: 0.96 }}
          transition={SPRING_SNAPPY}
          onClick={() => {
            setSubmitError("");
            setModalOpen(true);
          }}
          className="ws-primary inline-flex h-8 w-fit items-center gap-1.5 rounded-lg px-3.5 text-xs font-medium"
        >
          <Plus size={13} />
          Add website
        </motion.button>
      </motion.div>

      {/* Counters */}
      <div className="grid gap-4 sm:grid-cols-3">
        {[
          { label: "Total domains", value: loading ? null : websites.length },
          { label: "Audit completed", value: loading ? null : auditedCount },
          { label: "Failed", value: loading ? null : failedCount },
        ].map((stat, idx) => (
          <motion.div
            key={stat.label}
            custom={idx}
            initial="hidden"
            animate="visible"
            variants={CARD_VARIANTS}
            whileHover={{ y: -3 }}
            onMouseMove={trackPointer}
            className="spot ws-card trace-line rounded-xl px-5 py-4"
          >
            <p className="text-xs text-[#8b93a3]">{stat.label}</p>
            <p className="mt-2 text-2xl font-semibold tabular-nums text-white">
              <AnimatedNumber value={stat.value} />
            </p>
          </motion.div>
        ))}
      </div>

      {/* Search toolbar */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.12, duration: 0.3, ease: EASE_OUT }}
        className="flex flex-col gap-2.5 sm:flex-row sm:items-center"
      >
        <div className="flex h-9 flex-1 items-center gap-2 rounded-lg border border-white/[0.1] bg-[#070a11] px-3 transition focus-within:border-[#4d8dff]">
          <Search size={14} className="text-[#64748b]" />

          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter by hostname or name..."
            className="w-full bg-transparent text-xs text-white outline-none placeholder:text-[#64748b]"
          />

          <AnimatePresence>
            {search && (
              <motion.button
                type="button"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                whileTap={{ scale: 0.85 }}
                onClick={() => setSearch("")}
                aria-label="Clear search"
                className="text-[#8b93a3] hover:text-white"
              >
                <X size={13} />
              </motion.button>
            )}
          </AnimatePresence>
        </div>

        <motion.button
          type="button"
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.96 }}
          transition={SPRING_SNAPPY}
          onClick={() => loadWebsites(true)}
          disabled={loading || refreshing}
          className="ws-secondary flex h-9 items-center justify-center gap-1.5 rounded-lg px-3.5 text-xs font-medium"
        >
          <RefreshCw size={12} className={refreshing ? "animate-spin" : ""} />
          Refresh
        </motion.button>
      </motion.div>

      {/* Upgrade confirmation */}
      <AnimatePresence>
        {upgradeNotice && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="flex items-center justify-between gap-2.5 overflow-hidden rounded-xl border border-emerald-500/25 bg-emerald-500/[0.08] px-4 py-3 text-xs text-emerald-300"
          >
            <div className="flex items-center gap-2">
              <CheckCircle2 size={14} className="shrink-0" />
              <span>{upgradeNotice}</span>
            </div>
            <button
              type="button"
              onClick={() => setUpgradeNotice("")}
              className="text-[#8b93a3] transition hover:text-white"
            >
              Dismiss
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Error */}
      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="flex flex-wrap items-center gap-2.5 overflow-hidden rounded-xl border border-rose-500/25 bg-rose-500/[0.08] px-4 py-3 text-xs text-rose-300"
          >
            <AlertCircle size={14} />
            <span className="flex-1">{error}</span>
            {(subscription?.plan === "free" || /upgrade|limit/i.test(error)) && (
              <button
                type="button"
                onClick={() => {
                  setUpgradeNotice("");
                  setUpgradeOpen(true);
                }}
                className="ws-primary inline-flex h-7 items-center gap-1 rounded-md px-2.5 text-[11px] font-medium"
              >
                <Crown size={11} />
                Upgrade plan
              </button>
            )}
            <button
              type="button"
              onClick={() => loadWebsites(true)}
              className="font-medium underline hover:text-white"
            >
              Retry
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Animated domain grid */}
      {loading ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {[1, 2, 3].map((item) => (
            <motion.div
              key={item}
              animate={{ opacity: [0.45, 0.85, 0.45] }}
              transition={{ duration: 1.4, delay: item * 0.12, repeat: Infinity }}
              className="ws-card h-48 rounded-xl"
            />
          ))}
        </div>
      ) : filteredWebsites.length > 0 ? (
        <motion.div
          layout
          className="grid gap-4 md:grid-cols-2 xl:grid-cols-3"
        >
          <AnimatePresence mode="popLayout">
            {filteredWebsites.map((website, index) => (
              <WebsiteCard
                key={website._id}
                index={index}
                website={website}
                onDelete={setDeleteTarget}
                onRunAudit={handleRunAudit}
                onToggleActive={handleToggleActive}
                auditing={auditingWebsiteId === website._id}
              />
            ))}
          </AnimatePresence>
        </motion.div>
      ) : (
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.28 }}
          className="ws-card flex min-h-[260px] flex-col items-center justify-center rounded-xl px-6 text-center"
        >
          <Globe className="text-[#4d8dff]" size={22} />

          <h2 className="mt-3 text-sm font-medium text-white">
            {search ? "No matching websites" : "No websites configured"}
          </h2>

          <p className="mt-1 max-w-sm text-xs text-[#8b93a3]">
            {search
              ? "Try searching with another domain or website name."
              : "Add your first website to begin running SEO audits."}
          </p>

          {!search && (
            <motion.button
              type="button"
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.96 }}
              onClick={() => {
                setSubmitError("");
                setModalOpen(true);
              }}
              className="ws-primary mt-4 inline-flex h-8 items-center gap-1.5 rounded-lg px-3.5 text-xs font-medium"
            >
              <Plus size={13} />
              Add website
            </motion.button>
          )}
        </motion.div>
      )}

      {/* Add modal */}
      <AddWebsiteModal
        open={modalOpen}
        onClose={() => {
          if (!submitting) {
            setModalOpen(false);
            setSubmitLimitError(false);
          }
        }}
        onSubmit={handleAddWebsite}
        submitting={submitting}
        error={submitError}
        onUpgrade={
          submitLimitError
            ? () => {
                setModalOpen(false);
                setSubmitError("");
                setSubmitLimitError(false);
                setUpgradeNotice("");
                setUpgradeOpen(true);
              }
            : undefined
        }
      />

      <UpgradePlanModal
        open={upgradeOpen}
        onClose={() => setUpgradeOpen(false)}
        currentPlan={subscription?.plan || "free"}
        pendingPlan={subscription?.pendingPlan || null}
        onVerified={(msg) => {
          setUpgradeNotice(msg);
          api.get("/subscriptions/me").then((res) => setSubscription(res.data.data)).catch(() => {});
        }}
        onActivated={(updatedSub) => {
          setSubscription(updatedSub);
          setError("");
          setSubmitError("");
          setSubmitLimitError(false);
          setUpgradeNotice(`${updatedSub.planName} plan active. You can now add more websites.`);
          loadWebsites(true);
        }}
        onDismissed={() => {
          api.get("/subscriptions/me").then((res) => setSubscription(res.data.data)).catch(() => {});
        }}
        onFailed={(msg) => setError(msg)}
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
              className="absolute inset-0 cursor-default bg-black/75 backdrop-blur-xs"
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: 14 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92, y: 10 }}
              transition={SPRING_SNAPPY}
              className="relative w-full max-w-sm rounded-2xl border border-white/[0.1] bg-[#090c14] p-5 shadow-2xl"
            >
              <h2 className="text-sm font-semibold text-white">Delete website</h2>

              <p className="mt-2 break-all text-xs leading-5 text-[#8b93a3]">
                Remove{" "}
                <span className="font-mono text-white">
                  {deleteTarget.hostname}
                </span>{" "}
                from your workspace? This does not affect your live website.
              </p>

              <div className="mt-5 flex justify-end gap-2">
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.96 }}
                  disabled={deleting}
                  onClick={() => setDeleteTarget(null)}
                  className="ws-secondary h-8 rounded-lg px-3 text-xs font-medium"
                >
                  Cancel
                </motion.button>

                <motion.button
                  type="button"
                  whileTap={{ scale: 0.96 }}
                  disabled={deleting}
                  onClick={handleDeleteWebsite}
                  className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-rose-600 px-3 text-xs font-medium text-white transition hover:bg-rose-500 disabled:opacity-50"
                >
                  {deleting ? (
                    <LoaderCircle size={13} className="animate-spin" />
                  ) : (
                    <Trash2 size={12} />
                  )}
                  Delete
                </motion.button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
