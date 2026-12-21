
import { useCallback, useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ShieldCheck,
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

  const activeOnPage = users.filter(
    (item) => !item.isDisabled
  ).length;

  const disabledOnPage = users.length - activeOnPage;

  return (
    <div className="space-y-8 pb-10">
      {/* Header */}
      <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div>
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-violet-400/20 bg-violet-500/10 px-3 py-1.5 text-xs font-semibold text-violet-300">
            <ShieldCheck size={14} />
            Administrator workspace
          </div>

          <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
            User management
          </h1>

          <p className="mt-2 text-sm text-slate-400">
            Manage accounts, monitor access and control user permissions.
          </p>
        </div>

        <button
          onClick={() => fetchUsers(pagination.page, search.trim())}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm font-medium text-slate-300 transition hover:border-violet-400/30 hover:bg-violet-500/10 hover:text-white disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            className={loading ? 'animate-spin' : ''}
          />
          Refresh
        </button>
      </div>

      {/* Summary cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl border border-white/[0.07] bg-[#101522] p-5"
        >
          <div className="flex items-center justify-between">
            <span className="text-sm text-slate-400">Total users</span>
            <div className="rounded-xl bg-violet-500/10 p-2.5 text-violet-300">
              <Users size={19} />
            </div>
          </div>
          <p className="mt-4 text-3xl font-bold text-white">
            {pagination.total}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Registered accounts
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.06 }}
          className="rounded-2xl border border-white/[0.07] bg-[#101522] p-5"
        >
          <div className="flex items-center justify-between">
            <span className="text-sm text-slate-400">Active on page</span>
            <div className="rounded-xl bg-emerald-500/10 p-2.5 text-emerald-300">
              <UserCheck size={19} />
            </div>
          </div>
          <p className="mt-4 text-3xl font-bold text-white">
            {activeOnPage}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Currently enabled
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.12 }}
          className="rounded-2xl border border-white/[0.07] bg-[#101522] p-5"
        >
          <div className="flex items-center justify-between">
            <span className="text-sm text-slate-400">Disabled on page</span>
            <div className="rounded-xl bg-rose-500/10 p-2.5 text-rose-300">
              <UserX size={19} />
            </div>
          </div>
          <p className="mt-4 text-3xl font-bold text-white">
            {disabledOnPage}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Access restricted
          </p>
        </motion.div>
      </div>

      {/* User table */}
      <div className="overflow-hidden rounded-2xl border border-white/[0.07] bg-[#101522]">
        <div className="flex flex-col justify-between gap-4 border-b border-white/[0.07] p-5 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-semibold text-white">
              Registered accounts
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Search and manage FlowPilot users.
            </p>
          </div>

          <div className="relative w-full sm:max-w-xs">
            <Search
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
            />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search name or email..."
              className="w-full rounded-xl border border-white/10 bg-[#080b14] py-3 pl-10 pr-4 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-violet-400/50 focus:ring-2 focus:ring-violet-500/10"
            />
          </div>
        </div>

        <AnimatePresence mode="wait">
          {loading ? (
            <motion.div
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex min-h-64 flex-col items-center justify-center gap-3"
            >
              <Loader2 size={27} className="animate-spin text-violet-400" />
              <p className="text-sm text-slate-500">
                Loading accounts...
              </p>
            </motion.div>
          ) : error ? (
            <motion.div
              key="error"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex min-h-64 flex-col items-center justify-center gap-3 px-5 text-center"
            >
              <AlertCircle size={30} className="text-rose-400" />
              <p className="text-sm text-rose-300">{error}</p>
              <button
                onClick={() => fetchUsers(pagination.page, search.trim())}
                className="text-sm font-medium text-violet-300 hover:text-violet-200"
              >
                Try again
              </button>
            </motion.div>
          ) : users.length === 0 ? (
            <motion.div
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex min-h-64 flex-col items-center justify-center gap-3"
            >
              <Users size={32} className="text-slate-600" />
              <p className="text-sm text-slate-400">
                No matching users found.
              </p>
            </motion.div>
          ) : (
            <motion.div
              key="users"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="overflow-x-auto"
            >
              <table className="w-full min-w-[760px] text-left">
                <thead>
                  <tr className="border-b border-white/[0.06] text-[10px] font-bold uppercase tracking-[0.15em] text-slate-500">
                    <th className="px-6 py-4">User</th>
                    <th className="px-6 py-4">Role</th>
                    <th className="px-6 py-4">Joined</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4 text-right">Action</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-white/[0.05]">
                  {users.map((item) => {
                    const isSelf = item._id === currentUser?.id;

                    return (
                      <tr
                        key={item._id}
                        className="transition hover:bg-white/[0.025]"
                      >
                        <td className="px-6 py-5">
                          <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-violet-400/20 bg-violet-500/10 text-sm font-bold text-violet-300">
                              {item.name?.charAt(0)?.toUpperCase() || 'U'}
                            </div>
                            <div className="min-w-0">
                              <p className="max-w-52 truncate text-sm font-semibold text-white">
                                {item.name}
                                {isSelf && (
                                  <span className="ml-2 text-[10px] font-medium text-violet-300">
                                    YOU
                                  </span>
                                )}
                              </p>
                              <p className="mt-1 max-w-52 truncate text-xs text-slate-500">
                                {item.email}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="px-6 py-5">
                          {item.role === 'admin' ? (
                            <span className="inline-flex items-center gap-1.5 rounded-lg border border-violet-400/20 bg-violet-500/10 px-2.5 py-1.5 text-xs font-medium text-violet-300">
                              <Shield size={12} />
                              Admin
                            </span>
                          ) : (
                            <span className="rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1.5 text-xs text-slate-400">
                              User
                            </span>
                          )}
                        </td>

                        <td className="px-6 py-5 text-xs text-slate-400">
                          {formatDate(item.createdAt)}
                        </td>

                        <td className="px-6 py-5">
                          {item.isDisabled ? (
                            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-rose-300">
                              <span className="h-1.5 w-1.5 rounded-full bg-rose-400" />
                              Disabled
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-300">
                              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                              Active
                            </span>
                          )}
                        </td>

                        <td className="px-6 py-5 text-right">
                          <button
                            disabled={isSelf || updatingId === item._id}
                            onClick={() => setConfirmUser(item)}
                            className={`inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-medium transition ${
                              isSelf
                                ? 'cursor-not-allowed border-white/[0.05] text-slate-600'
                                : item.isDisabled
                                  ? 'border-emerald-500/20 bg-emerald-500/[0.06] text-emerald-300 hover:bg-emerald-500/15'
                                  : 'border-rose-500/20 bg-rose-500/[0.06] text-rose-300 hover:bg-rose-500/15'
                            }`}
                          >
                            {updatingId === item._id ? (
                              <Loader2 size={13} className="animate-spin" />
                            ) : item.isDisabled ? (
                              <UserCheck size={13} />
                            ) : (
                              <UserX size={13} />
                            )}
                            {isSelf
                              ? 'Protected'
                              : item.isDisabled
                                ? 'Enable'
                                : 'Disable'}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Pagination */}
        <div className="flex flex-col justify-between gap-3 border-t border-white/[0.07] px-5 py-4 sm:flex-row sm:items-center">
          <p className="text-xs text-slate-500">
            Showing {users.length} of {pagination.total} accounts
          </p>

          <div className="flex items-center gap-2">
            <button
              disabled={pagination.page <= 1 || loading}
              onClick={() => pageChange(pagination.page - 1)}
              className="rounded-lg border border-white/10 p-2 text-slate-400 transition hover:bg-white/5 disabled:cursor-not-allowed disabled:opacity-30"
              aria-label="Previous page"
            >
              <ChevronLeft size={16} />
            </button>

            <span className="min-w-24 text-center text-xs text-slate-400">
              Page {pagination.page} of {Math.max(1, pagination.totalPages)}
            </span>

            <button
              disabled={
                pagination.page >= pagination.totalPages || loading
              }
              onClick={() => pageChange(pagination.page + 1)}
              className="rounded-lg border border-white/10 p-2 text-slate-400 transition hover:bg-white/5 disabled:cursor-not-allowed disabled:opacity-30"
              aria-label="Next page"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </div>

      {/* Success notice */}
      <AnimatePresence>
        {notice && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            className="flex items-center justify-between gap-3 rounded-xl border border-emerald-500/20 bg-emerald-500/[0.07] px-4 py-3 text-sm text-emerald-300"
          >
            <span className="flex items-center gap-2">
              <CheckCircle2 size={17} />
              {notice}
            </span>
            <button onClick={() => setNotice('')} aria-label="Dismiss">
              <X size={16} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Confirmation modal */}
      <AnimatePresence>
        {confirmUser && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-5 backdrop-blur-sm"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) {
                setConfirmUser(null);
              }
            }}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 12 }}
              className="w-full max-w-md rounded-2xl border border-white/10 bg-[#111725] p-6 shadow-2xl"
            >
              <div className="mb-5 flex items-center justify-between">
                <div className={`rounded-xl p-3 ${
                  confirmUser.isDisabled
                    ? 'bg-emerald-500/10 text-emerald-300'
                    : 'bg-rose-500/10 text-rose-300'
                }`}>
                  {confirmUser.isDisabled
                    ? <UserCheck size={22} />
                    : <UserX size={22} />}
                </div>

                <button
                  onClick={() => setConfirmUser(null)}
                  className="rounded-lg p-2 text-slate-500 hover:bg-white/5 hover:text-white"
                  aria-label="Close dialog"
                >
                  <X size={18} />
                </button>
              </div>

              <h3 className="text-xl font-bold text-white">
                {confirmUser.isDisabled
                  ? 'Enable this account?'
                  : 'Disable this account?'}
              </h3>

              <p className="mt-3 text-sm leading-6 text-slate-400">
                {confirmUser.isDisabled
                  ? `Restore access for ${confirmUser.name}? They will be able to use FlowPilot again.`
                  : `Restrict ${confirmUser.name}'s access to FlowPilot? Their existing session will no longer be authorized.`}
              </p>

              <div className="mt-6 flex gap-3">
                <button
                  onClick={() => setConfirmUser(null)}
                  className="flex-1 rounded-xl border border-white/10 px-4 py-3 text-sm font-medium text-slate-300 transition hover:bg-white/5"
                >
                  Cancel
                </button>

                <button
                  onClick={handleStatusChange}
                  className={`flex-1 rounded-xl px-4 py-3 text-sm font-semibold text-white transition ${
                    confirmUser.isDisabled
                      ? 'bg-emerald-600 hover:bg-emerald-500'
                      : 'bg-rose-600 hover:bg-rose-500'
                  }`}
                >
                  Confirm
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
