import { useCallback, useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Users,
  Search,
  RefreshCw,
  UserCheck,
  UserX,
  ChevronLeft,
  ChevronRight,
  Shield,
  AlertCircle,
  CheckCircle2,
  Loader2,
  X,
} from 'lucide-react';

import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { AnimatedNumber } from '../components/ui/MotionPrimitives';
import DirectoryTelemetryChart from '../components/charts/DirectoryTelemetryChart';
import { trackPointer } from '../utils/spotlight';
import { CARD_VARIANTS, EASE_OUT, ROW_VARIANTS, SPRING_SNAPPY } from '../utils/motion';

export default function Admin() {
  const { user: currentUser } = useAuth();

  const [users, setUsers] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 0,
  });

  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [updatingId, setUpdatingId] = useState(null);
  const [confirmUser, setConfirmUser] = useState(null);
  const [notice, setNotice] = useState('');

  const fetchUsers = useCallback(async (page = 1, query = '') => {
    setLoading(true);
    setError('');

    try {
      const response = await api.get('/admin/users', {
        params: {
          page,
          limit: 20,
          ...(query ? { search: query } : {}),
        },
      });

      const data = response.data.data;

      setUsers(data.users);
      setPagination(data.pagination);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to load users. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timeout = setTimeout(() => {
      fetchUsers(1, search.trim());
    }, 350);

    return () => clearTimeout(timeout);
  }, [search, fetchUsers]);

  const handleStatusChange = async () => {
    if (!confirmUser) return;

    const target = confirmUser;
    const nextStatus = !target.isDisabled;

    setUpdatingId(target._id);
    setError('');
    setNotice('');
    setConfirmUser(null);

    try {
      await api.patch(
        `/admin/users/${target._id}/status`,
        { isDisabled: nextStatus }
      );

      setNotice(
        `${target.name}'s account has been ${
          nextStatus ? 'disabled' : 'enabled'
        }.`
      );

      await fetchUsers(pagination.page, search.trim());
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to update account status.'
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const formatDate = (date) => {
    if (!date) return '—';

    return new Date(date).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  const pageChange = (nextPage) => {
    if (
      nextPage < 1 ||
      nextPage > pagination.totalPages ||
      loading
    ) {
      return;
    }

    fetchUsers(nextPage, search.trim());
  };

  const activeOnPage = users.filter((item) => !item.isDisabled).length;
  const disabledOnPage = users.length - activeOnPage;

  return (
    <div className="space-y-5 p-4 pb-10 sm:p-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.32, ease: EASE_OUT }}
        className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center"
      >
        <div>
          <h1 className="text-lg font-semibold tracking-tight text-white">User Management</h1>
          <p className="mt-0.5 text-xs text-[#8b93a3]">
            Registered accounts, roles, and access control
          </p>
        </div>

        <motion.button
          type="button"
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.96 }}
          transition={SPRING_SNAPPY}
          onClick={() => fetchUsers(pagination.page, search.trim())}
          disabled={loading}
          className="ws-secondary inline-flex h-8 w-fit items-center gap-1.5 rounded-lg px-3.5 text-xs font-medium"
        >
          <RefreshCw size={12} className={loading ? 'animate-spin' : ''} />
          Refresh
        </motion.button>
      </motion.div>

      {/* Summary cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        {[
          { label: 'Total users', value: loading ? null : pagination.total },
          { label: 'Active on page', value: loading ? null : activeOnPage },
          { label: 'Disabled on page', value: loading ? null : disabledOnPage },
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
            <p className="mt-2 text-2xl font-semibold tracking-tight tabular-nums text-white">
              <AnimatedNumber value={stat.value} />
            </p>
          </motion.div>
        ))}
      </div>

      {/* Directory Telemetry */}
      <DirectoryTelemetryChart users={users} loading={loading} />

      {/* Search toolbar */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.12, duration: 0.3, ease: EASE_OUT }}
        className="flex items-center justify-between gap-3"
      >
        <div className="relative w-full max-w-sm">
          <Search
            size={14}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-[#64748b]"
          />
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search by name or email..."
            className="h-9 w-full rounded-lg border border-white/[0.1] bg-[#070a11] pl-9 pr-3 text-xs text-white outline-none transition placeholder:text-[#64748b] focus:border-[#4d8dff]"
          />
        </div>
      </motion.div>

      <AnimatePresence>
        {notice && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="flex items-center justify-between gap-3 overflow-hidden rounded-xl border border-emerald-500/25 bg-emerald-500/[0.08] px-4 py-3 text-xs text-emerald-300"
          >
            <span className="flex items-center gap-2">
              <CheckCircle2 size={14} />
              {notice}
            </span>
            <motion.button
              type="button"
              whileTap={{ scale: 0.85 }}
              onClick={() => setNotice('')}
              aria-label="Dismiss"
            >
              <X size={14} />
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* User Directory */}
      <motion.div
        custom={3}
        initial="hidden"
        animate="visible"
        variants={CARD_VARIANTS}
        className="ws-card overflow-hidden rounded-xl"
      >
        {loading ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex min-h-56 flex-col items-center justify-center gap-2"
          >
            <Loader2 size={18} className="animate-spin text-[#4d8dff]" />
            <p className="text-xs text-[#8b93a3]">Loading accounts...</p>
          </motion.div>
        ) : error ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex min-h-56 flex-col items-center justify-center gap-2 px-6 text-center"
          >
            <AlertCircle size={20} className="text-rose-400" />
            <p className="text-xs text-rose-300">{error}</p>
            <button
              type="button"
              onClick={() => fetchUsers(pagination.page, search.trim())}
              className="text-xs font-medium text-[#7fabff] underline hover:text-white"
            >
              Try again
            </button>
          </motion.div>
        ) : users.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex min-h-56 flex-col items-center justify-center gap-2"
          >
            <Users size={20} className="text-[#4d8dff]" />
            <p className="text-xs text-[#8b93a3]">No matching users found.</p>
          </motion.div>
        ) : (
          <>
            {/* Mobile rows (< md) */}
            <div className="divide-y divide-white/[0.06] md:hidden">
              {users.map((item, idx) => {
                const isSelf = item._id === currentUser?.id;

                return (
                  <motion.div
                    key={item._id}
                    custom={idx}
                    initial="hidden"
                    animate="visible"
                    variants={ROW_VARIANTS}
                    className="space-y-2.5 px-5 py-3.5"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="truncate text-xs font-medium text-white">
                          {item.name}
                          {isSelf && (
                            <span className="ml-1.5 text-[10px] text-[#7fabff]">(you)</span>
                          )}
                        </p>
                        <p className="truncate font-mono text-[11px] text-[#8b93a3]">{item.email}</p>
                      </div>

                      {item.role === 'admin' ? (
                        <span className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-[#4d8dff]/30 bg-[#2f7bff]/15 px-2 py-0.5 text-[10px] font-medium text-[#7fabff]">
                          <Shield size={10} /> Admin
                        </span>
                      ) : (
                        <span className="shrink-0 rounded-lg border border-white/10 bg-white/[0.03] px-2 py-0.5 text-[10px] text-[#8b93a3]">
                          User
                        </span>
                      )}
                    </div>

                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3 text-[11px]">
                        <span className={item.isDisabled ? 'text-rose-400' : 'text-emerald-400'}>
                          {item.isDisabled ? 'Disabled' : 'Active'}
                        </span>
                        <span className="text-[#64748b]">{formatDate(item.createdAt)}</span>
                      </div>

                      <motion.button
                        type="button"
                        whileTap={isSelf ? undefined : { scale: 0.94 }}
                        disabled={isSelf || updatingId === item._id}
                        onClick={() => setConfirmUser(item)}
                        className={`inline-flex h-7 items-center gap-1 rounded-lg border px-2.5 text-[11px] font-medium transition ${
                          isSelf
                            ? 'cursor-not-allowed border-white/[0.06] text-[#64748b]'
                            : item.isDisabled
                              ? 'border-[#4d8dff]/30 bg-[#2f7bff]/15 text-[#7fabff]'
                              : 'border-rose-500/30 bg-rose-500/10 text-rose-300'
                        }`}
                      >
                        {updatingId === item._id ? (
                          <Loader2 size={11} className="animate-spin" />
                        ) : item.isDisabled ? (
                          <UserCheck size={11} />
                        ) : (
                          <UserX size={11} />
                        )}
                        {isSelf ? 'Protected' : item.isDisabled ? 'Enable' : 'Disable'}
                      </motion.button>
                    </div>
                  </motion.div>
                );
              })}
            </div>

            {/* Desktop table (>= md) */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full min-w-[720px] text-left text-xs">
                <thead>
                  <tr className="border-b border-white/[0.08] text-[#8b93a3]">
                    <th className="px-5 py-3 font-medium">User</th>
                    <th className="px-4 py-3 font-medium">Role</th>
                    <th className="px-4 py-3 font-medium">Joined</th>
                    <th className="px-4 py-3 font-medium">Status</th>
                    <th className="px-5 py-3 text-right font-medium">Action</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-white/[0.06]">
                  {users.map((item, idx) => {
                    const isSelf = item._id === currentUser?.id;

                    return (
                      <motion.tr
                        key={item._id}
                        custom={idx}
                        initial="hidden"
                        animate="visible"
                        variants={ROW_VARIANTS}
                        className="transition-colors hover:bg-white/[0.03]"
                      >
                        <td className="px-5 py-3.5">
                          <div className="min-w-0">
                            <p className="max-w-56 truncate font-medium text-slate-200">
                              {item.name}
                              {isSelf && (
                                <span className="ml-1.5 text-[10px] font-normal text-[#7fabff]">
                                  (you)
                                </span>
                              )}
                            </p>
                            <p className="max-w-56 truncate font-mono text-[11px] text-[#8b93a3]">
                              {item.email}
                            </p>
                          </div>
                        </td>

                        <td className="px-4 py-3.5">
                          {item.role === 'admin' ? (
                            <span className="inline-flex items-center gap-1 rounded-lg border border-[#4d8dff]/30 bg-[#2f7bff]/15 px-2 py-0.5 text-[11px] font-medium text-[#7fabff]">
                              <Shield size={10} />
                              Admin
                            </span>
                          ) : (
                            <span className="rounded-lg border border-white/10 px-2 py-0.5 text-[11px] text-[#8b93a3]">
                              User
                            </span>
                          )}
                        </td>

                        <td className="px-4 py-3.5 text-[#8b93a3]">
                          {formatDate(item.createdAt)}
                        </td>

                        <td className="px-4 py-3.5">
                          {item.isDisabled ? (
                            <span className="inline-flex items-center gap-1.5 text-rose-400">
                              <span className="h-1.5 w-1.5 rounded-full bg-rose-400" />
                              Disabled
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 text-slate-200">
                              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                              Active
                            </span>
                          )}
                        </td>

                        <td className="px-5 py-3.5 text-right">
                          <motion.button
                            type="button"
                            whileHover={isSelf ? undefined : { scale: 1.04 }}
                            whileTap={isSelf ? undefined : { scale: 0.95 }}
                            disabled={isSelf || updatingId === item._id}
                            onClick={() => setConfirmUser(item)}
                            className={`inline-flex h-7 items-center gap-1.5 rounded-lg border px-2.5 text-[11px] font-medium transition ${
                              isSelf
                                ? 'cursor-not-allowed border-white/[0.06] text-[#64748b]'
                                : item.isDisabled
                                  ? 'border-[#4d8dff]/30 bg-[#2f7bff]/15 text-[#7fabff] hover:bg-[#2f7bff]/25'
                                  : 'border-rose-500/30 bg-rose-500/10 text-rose-300 hover:bg-rose-500/20'
                            }`}
                          >
                            {updatingId === item._id ? (
                              <Loader2 size={11} className="animate-spin" />
                            ) : item.isDisabled ? (
                              <UserCheck size={11} />
                            ) : (
                              <UserX size={11} />
                            )}
                            {isSelf
                              ? 'Protected'
                              : item.isDisabled
                                ? 'Enable'
                                : 'Disable'}
                          </motion.button>
                        </td>
                      </motion.tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </>
        )}

        {/* Pagination */}
        <div className="flex flex-col justify-between gap-3 border-t border-white/[0.08] px-5 py-3.5 sm:flex-row sm:items-center">
          <p className="text-xs text-[#8b93a3]">
            Showing {users.length} of {pagination.total} accounts
          </p>

          <div className="flex items-center gap-2">
            <motion.button
              type="button"
              whileTap={{ scale: 0.9 }}
              disabled={pagination.page <= 1 || loading}
              onClick={() => pageChange(pagination.page - 1)}
              className="ws-secondary flex h-7 w-7 items-center justify-center rounded-lg disabled:cursor-not-allowed disabled:opacity-40"
              aria-label="Previous page"
            >
              <ChevronLeft size={13} />
            </motion.button>

            <span className="min-w-20 text-center text-xs text-[#8b93a3]">
              Page {pagination.page} of {Math.max(1, pagination.totalPages)}
            </span>

            <motion.button
              type="button"
              whileTap={{ scale: 0.9 }}
              disabled={pagination.page >= pagination.totalPages || loading}
              onClick={() => pageChange(pagination.page + 1)}
              className="ws-secondary flex h-7 w-7 items-center justify-center rounded-lg disabled:cursor-not-allowed disabled:opacity-40"
              aria-label="Next page"
            >
              <ChevronRight size={13} />
            </motion.button>
          </div>
        </div>
      </motion.div>

      {/* Confirmation modal */}
      <AnimatePresence>
        {confirmUser && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/75 p-5 backdrop-blur-xs"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) {
                setConfirmUser(null);
              }
            }}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: 14 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92, y: 10 }}
              transition={SPRING_SNAPPY}
              className="w-full max-w-md rounded-2xl border border-white/[0.1] bg-[#090c14] p-5 shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-white/[0.08] pb-3">
                <h3 className="text-sm font-semibold text-white">
                  {confirmUser.isDisabled ? 'Enable account' : 'Disable account'}
                </h3>
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.88 }}
                  onClick={() => setConfirmUser(null)}
                  className="rounded-lg p-1 text-[#8b93a3] hover:bg-white/[0.06] hover:text-white"
                  aria-label="Close dialog"
                >
                  <X size={15} />
                </motion.button>
              </div>

              <p className="mt-4 text-xs leading-5 text-[#8b93a3]">
                {confirmUser.isDisabled
                  ? `Restore access for ${confirmUser.name}? They will be able to sign in and use FlowPilot again.`
                  : `Restrict ${confirmUser.name}'s access to FlowPilot? Their existing session will no longer be authorized.`}
              </p>

              <div className="mt-5 flex justify-end gap-2">
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.96 }}
                  onClick={() => setConfirmUser(null)}
                  className="ws-secondary h-8 rounded-lg px-3 text-xs font-medium"
                >
                  Cancel
                </motion.button>

                <motion.button
                  type="button"
                  whileTap={{ scale: 0.96 }}
                  onClick={handleStatusChange}
                  className={`h-8 rounded-lg px-3.5 text-xs font-medium text-white transition ${
                    confirmUser.isDisabled
                      ? 'ws-primary'
                      : 'bg-rose-600 hover:bg-rose-500'
                  }`}
                >
                  Confirm
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
