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
    <div className="pb-10">
      {/* Header */}
      <div className="flex flex-col justify-between gap-3 border-b border-neutral-800 px-6 py-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-base font-semibold text-white">User Management</h1>
          <p className="mt-0.5 text-xs text-neutral-500">
            Registered accounts, roles, and access control
          </p>
        </div>

        <button
          type="button"
          onClick={() => fetchUsers(pagination.page, search.trim())}
          disabled={loading}
          className="ws-secondary inline-flex h-8 w-fit items-center gap-1.5 rounded px-3 text-xs font-medium"
        >
          <RefreshCw size={12} className={loading ? 'animate-spin' : ''} />
          Refresh
        </button>
      </div>

      {/* Summary strip */}
      <div className="grid divide-y divide-neutral-800 border-b border-neutral-800 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
        <div className="px-6 py-4">
          <p className="text-xs text-neutral-500">Total users</p>
          <p className="mt-1.5 text-2xl font-semibold tracking-tight tabular-nums text-white">
            {loading ? '—' : pagination.total}
          </p>
        </div>

        <div className="px-6 py-4">
          <p className="text-xs text-neutral-500">Active on page</p>
          <p className="mt-1.5 text-2xl font-semibold tracking-tight tabular-nums text-white">
            {loading ? '—' : activeOnPage}
          </p>
        </div>

        <div className="px-6 py-4">
          <p className="text-xs text-neutral-500">Disabled on page</p>
          <p className="mt-1.5 text-2xl font-semibold tracking-tight tabular-nums text-white">
            {loading ? '—' : disabledOnPage}
          </p>
        </div>
      </div>

      {/* Search toolbar */}
      <div className="flex items-center justify-between gap-3 border-b border-neutral-800 px-6 py-3">
        <div className="relative w-full max-w-sm">
          <Search
            size={13}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-500"
          />
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search by name or email..."
            className="h-8 w-full rounded border border-neutral-800 bg-[#121212] pl-8 pr-3 text-xs text-white outline-none transition placeholder:text-neutral-600 focus:border-neutral-600"
          />
        </div>
      </div>

      {notice && (
        <div className="flex items-center justify-between gap-3 border-b border-neutral-800 bg-emerald-950/30 px-6 py-3 text-xs text-emerald-300">
          <span className="flex items-center gap-2">
            <CheckCircle2 size={14} />
            {notice}
          </span>
          <button type="button" onClick={() => setNotice('')} aria-label="Dismiss">
            <X size={14} />
          </button>
        </div>
      )}

      {/* User Directory */}
      <div className="border-b border-neutral-800">
        {loading ? (
          <div className="flex min-h-56 flex-col items-center justify-center gap-2">
            <Loader2 size={18} className="animate-spin text-neutral-400" />
            <p className="text-xs text-neutral-500">Loading accounts...</p>
          </div>
        ) : error ? (
          <div className="flex min-h-56 flex-col items-center justify-center gap-2 px-6 text-center">
            <AlertCircle size={20} className="text-red-400" />
            <p className="text-xs text-red-300">{error}</p>
            <button
              type="button"
              onClick={() => fetchUsers(pagination.page, search.trim())}
              className="text-xs font-medium text-neutral-300 underline hover:text-white"
            >
              Try again
            </button>
          </div>
        ) : users.length === 0 ? (
          <div className="flex min-h-56 flex-col items-center justify-center gap-2">
            <Users size={20} className="text-neutral-600" />
            <p className="text-xs text-neutral-400">No matching users found.</p>
          </div>
        ) : (
          <>
            {/* Mobile rows (< md) */}
            <div className="divide-y divide-neutral-800/80 md:hidden">
              {users.map((item) => {
                const isSelf = item._id === currentUser?.id;

                return (
                  <div key={item._id} className="space-y-2.5 px-6 py-3.5">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="truncate text-xs font-medium text-white">
                          {item.name}
                          {isSelf && (
                            <span className="ml-1.5 text-[10px] text-neutral-400">(you)</span>
                          )}
                        </p>
                        <p className="truncate font-mono text-[11px] text-neutral-500">{item.email}</p>
                      </div>

                      {item.role === 'admin' ? (
                        <span className="inline-flex shrink-0 items-center gap-1 rounded border border-neutral-700 bg-neutral-900 px-1.5 py-0.5 text-[10px] font-medium text-neutral-200">
                          <Shield size={10} /> Admin
                        </span>
                      ) : (
                        <span className="shrink-0 rounded border border-neutral-800 bg-neutral-950 px-1.5 py-0.5 text-[10px] text-neutral-400">
                          User
                        </span>
                      )}
                    </div>

                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3 text-[11px]">
                        <span className={item.isDisabled ? 'text-red-400' : 'text-emerald-400'}>
                          {item.isDisabled ? 'Disabled' : 'Active'}
                        </span>
                        <span className="text-neutral-500">{formatDate(item.createdAt)}</span>
                      </div>

                      <button
                        type="button"
                        disabled={isSelf || updatingId === item._id}
                        onClick={() => setConfirmUser(item)}
                        className={`inline-flex h-7 items-center gap-1 rounded border px-2.5 text-[11px] font-medium transition ${
                          isSelf
                            ? 'cursor-not-allowed border-neutral-800 text-neutral-600'
                            : item.isDisabled
                              ? 'border-neutral-700 bg-neutral-900 text-neutral-200'
                              : 'border-red-900 bg-red-950/30 text-red-300'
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
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Desktop table (>= md) */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full min-w-[720px] text-left text-xs">
                <thead>
                  <tr className="border-b border-neutral-800 text-neutral-500">
                    <th className="px-6 py-2.5 font-medium">User</th>
                    <th className="px-4 py-2.5 font-medium">Role</th>
                    <th className="px-4 py-2.5 font-medium">Joined</th>
                    <th className="px-4 py-2.5 font-medium">Status</th>
                    <th className="px-6 py-2.5 text-right font-medium">Action</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-neutral-800/70">
                  {users.map((item) => {
                    const isSelf = item._id === currentUser?.id;

                    return (
                      <tr key={item._id} className="transition hover:bg-neutral-900/50">
                        <td className="px-6 py-3">
                          <div className="min-w-0">
                            <p className="max-w-56 truncate font-medium text-neutral-200">
                              {item.name}
                              {isSelf && (
                                <span className="ml-1.5 text-[10px] font-normal text-neutral-500">
                                  (you)
                                </span>
                              )}
                            </p>
                            <p className="max-w-56 truncate font-mono text-[11px] text-neutral-500">
                              {item.email}
                            </p>
                          </div>
                        </td>

                        <td className="px-4 py-3">
                          {item.role === 'admin' ? (
                            <span className="inline-flex items-center gap-1 rounded border border-neutral-700 bg-neutral-900 px-2 py-0.5 text-[11px] font-medium text-neutral-200">
                              <Shield size={10} />
                              Admin
                            </span>
                          ) : (
                            <span className="rounded border border-neutral-800 px-2 py-0.5 text-[11px] text-neutral-400">
                              User
                            </span>
                          )}
                        </td>

                        <td className="px-4 py-3 text-neutral-400">
                          {formatDate(item.createdAt)}
                        </td>

                        <td className="px-4 py-3">
                          {item.isDisabled ? (
                            <span className="inline-flex items-center gap-1.5 text-red-400">
                              <span className="h-1.5 w-1.5 rounded-full bg-red-500" />
                              Disabled
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 text-neutral-300">
                              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                              Active
                            </span>
                          )}
                        </td>

                        <td className="px-6 py-3 text-right">
                          <button
                            type="button"
                            disabled={isSelf || updatingId === item._id}
                            onClick={() => setConfirmUser(item)}
                            className={`inline-flex h-7 items-center gap-1.5 rounded border px-2.5 text-[11px] font-medium transition ${
                              isSelf
                                ? 'cursor-not-allowed border-neutral-800 text-neutral-600'
                                : item.isDisabled
                                  ? 'border-neutral-700 bg-neutral-900 text-neutral-200 hover:bg-neutral-800'
                                  : 'border-red-900 bg-red-950/30 text-red-300 hover:bg-red-950/60'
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
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </>
        )}

        {/* Pagination */}
        <div className="flex flex-col justify-between gap-3 border-t border-neutral-800 px-6 py-3 sm:flex-row sm:items-center">
          <p className="text-xs text-neutral-500">
            Showing {users.length} of {pagination.total} accounts
          </p>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={pagination.page <= 1 || loading}
              onClick={() => pageChange(pagination.page - 1)}
              className="ws-secondary flex h-7 w-7 items-center justify-center rounded disabled:cursor-not-allowed disabled:opacity-40"
              aria-label="Previous page"
            >
              <ChevronLeft size={13} />
            </button>

            <span className="min-w-20 text-center text-xs text-neutral-400">
              Page {pagination.page} of {Math.max(1, pagination.totalPages)}
            </span>

            <button
              type="button"
              disabled={pagination.page >= pagination.totalPages || loading}
              onClick={() => pageChange(pagination.page + 1)}
              className="ws-secondary flex h-7 w-7 items-center justify-center rounded disabled:cursor-not-allowed disabled:opacity-40"
              aria-label="Next page"
            >
              <ChevronRight size={13} />
            </button>
          </div>
        </div>
      </div>

      {/* Confirmation modal */}
      <AnimatePresence>
        {confirmUser && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/75 p-5"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) {
                setConfirmUser(null);
              }
            }}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              transition={{ duration: 0.12 }}
              className="w-full max-w-md rounded-md border border-neutral-800 bg-[#0e0e0e] p-5 shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-neutral-800 pb-3">
                <h3 className="text-sm font-semibold text-white">
                  {confirmUser.isDisabled ? 'Enable account' : 'Disable account'}
                </h3>
                <button
                  type="button"
                  onClick={() => setConfirmUser(null)}
                  className="rounded p-1 text-neutral-500 hover:bg-neutral-800 hover:text-white"
                  aria-label="Close dialog"
                >
                  <X size={15} />
                </button>
              </div>

              <p className="mt-4 text-xs leading-5 text-neutral-400">
                {confirmUser.isDisabled
                  ? `Restore access for ${confirmUser.name}? They will be able to sign in and use FlowPilot again.`
                  : `Restrict ${confirmUser.name}'s access to FlowPilot? Their existing session will no longer be authorized.`}
              </p>

              <div className="mt-5 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmUser(null)}
                  className="ws-secondary h-8 rounded px-3 text-xs font-medium"
                >
                  Cancel
                </button>

                <button
                  type="button"
                  onClick={handleStatusChange}
                  className={`h-8 rounded px-3.5 text-xs font-medium text-white transition ${
                    confirmUser.isDisabled
                      ? 'bg-neutral-100 !text-black hover:bg-neutral-300'
                      : 'bg-red-600 hover:bg-red-500'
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
