import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertCircle,
  CheckCircle2,
  CreditCard,
  Eye,
  EyeOff,
  Globe,
  KeyRound,
  Laptop,
  LoaderCircle,
  LogOut,
  RefreshCw,
  Save,
  ShieldCheck,
  User,
} from 'lucide-react';

import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { AnimatedNumber } from '../components/ui/MotionPrimitives';
import UpgradePlanModal from '../components/billing/UpgradePlanModal';
import { trackPointer } from '../utils/spotlight';
import { CARD_VARIANTS, EASE_OUT, ROW_VARIANTS, SPRING_SNAPPY } from '../utils/motion';

const TABS = [
  { id: 'all', label: 'All settings' },
  { id: 'account', label: 'Profile & Security' },
  { id: 'monitoring', label: 'Monitoring & Sessions' },
];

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

function formatSchedule(minutes) {
  if (minutes === 15) return 'Every 15 min';
  if (minutes === 60) return 'Hourly';
  return 'Daily';
}

function summarizeUserAgent(ua) {
  if (!ua || ua === 'Browser session') return 'Browser session';

  const browser = ua.includes('Edg/')
    ? 'Microsoft Edge'
    : ua.includes('Chrome/')
      ? 'Chrome'
      : ua.includes('Firefox/')
        ? 'Firefox'
        : ua.includes('Safari/')
          ? 'Safari'
          : 'Web Client';

  const os = ua.includes('Windows')
    ? 'Windows'
    : ua.includes('Mac OS')
      ? 'macOS'
      : ua.includes('Linux')
        ? 'Linux'
        : ua.includes('Android')
          ? 'Android'
          : ua.includes('iPhone') || ua.includes('iPad')
            ? 'iOS'
            : '';

  return os ? `${browser} on ${os}` : browser;
}

function PasswordInput({
  label,
  value,
  onChange,
  placeholder,
  autoComplete,
  minLength,
}) {
  const [visible, setVisible] = useState(false);

  return (
    <div>
      <label className="mb-1.5 block text-xs font-medium text-slate-300">
        {label}
      </label>
      <div className="flex h-9 items-center gap-2 rounded-lg border border-white/[0.1] bg-white/[0.03] px-3 transition focus-within:border-[#4d8dff]">
        <input
          type={visible ? 'text' : 'password'}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          autoComplete={autoComplete}
          minLength={minLength}
          maxLength={128}
          required
          className="min-w-0 flex-1 bg-transparent text-xs text-white outline-none placeholder:text-[#64748b]"
        />
        <motion.button
          type="button"
          whileTap={{ scale: 0.85 }}
          onClick={() => setVisible((prev) => !prev)}
          aria-label={visible ? `Hide ${label}` : `Show ${label}`}
          className="text-[#8b93a3] transition hover:text-white"
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={visible ? 'off' : 'on'}
              initial={{ opacity: 0, scale: 0.75 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.75 }}
              transition={{ duration: 0.14 }}
              className="inline-flex"
            >
              {visible ? <EyeOff size={14} /> : <Eye size={14} />}
            </motion.span>
          </AnimatePresence>
        </motion.button>
      </div>
    </div>
  );
}

function WebsiteMonitoringRow({ site, index, onUpdated }) {
  const [draftName, setDraftName] = useState(site.name || site.hostname || '');
  const [savingName, setSavingName] = useState(false);
  const [toggling, setToggling] = useState(false);
  const [rowError, setRowError] = useState('');

  const trimmedDraft = draftName.trim();
  const currentName = site.name || site.hostname || '';
  const nameChanged = trimmedDraft.length > 0 && trimmedDraft !== currentName;

  const handleToggleMonitoring = async () => {
    try {
      setToggling(true);
      setRowError('');

      const response = await api.patch(`/websites/${site._id}`, {
        isActive: !site.isActive,
      });

      onUpdated(response.data.website);
    } catch (err) {
      setRowError(
        err.response?.data?.message || 'Unable to update monitoring state.'
      );
    } finally {
      setToggling(false);
    }
  };

  const handleSaveName = async (event) => {
    event.preventDefault();
    if (!nameChanged) return;

    try {
      setSavingName(true);
      setRowError('');

      const response = await api.patch(`/websites/${site._id}`, {
        name: trimmedDraft,
      });

      onUpdated(response.data.website);
    } catch (err) {
      setRowError(
        err.response?.data?.message || 'Unable to update website name.'
      );
    } finally {
      setSavingName(false);
    }
  };

  return (
    <motion.div
      custom={index}
      initial="hidden"
      animate="visible"
      variants={ROW_VARIANTS}
      className="px-5 py-4 transition-colors hover:bg-white/[0.02]"
    >
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
        <div className="min-w-0 flex-1">
          <form onSubmit={handleSaveName} className="flex flex-wrap items-center gap-2">
            <input
              type="text"
              value={draftName}
              onChange={(e) => setDraftName(e.target.value)}
              maxLength={100}
              aria-label={`Label for ${site.hostname}`}
              className="h-8 min-w-[180px] flex-1 rounded-lg border border-white/[0.09] bg-white/[0.03] px-2.5 text-xs font-medium text-white outline-none transition focus:border-[#4d8dff] sm:max-w-xs"
            />
            <AnimatePresence>
              {nameChanged && (
                <motion.button
                  type="submit"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  whileTap={{ scale: 0.95 }}
                  disabled={savingName}
                  className="ws-primary inline-flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-[11px] font-medium"
                >
                  {savingName ? (
                    <LoaderCircle size={12} className="animate-spin" />
                  ) : (
                    <Save size={12} />
                  )}
                  Save label
                </motion.button>
              )}
            </AnimatePresence>
          </form>

          <div className="mt-1.5 flex flex-wrap items-center gap-2.5 text-[11px] text-[#8b93a3]">
            <span className="font-mono text-[#7fabff]">{site.hostname}</span>
            <span>·</span>
            <span>{formatSchedule(site.scheduleMinutes)}</span>
            <span>·</span>
            <span className={site.isActive ? 'text-emerald-400' : 'text-[#ffc06a]'}>
              {site.isActive ? 'Scheduled audits active' : 'Scheduled audits paused'}
            </span>
          </div>

          {rowError && (
            <p className="mt-1.5 text-[11px] text-rose-400">{rowError}</p>
          )}
        </div>

        <div className="flex shrink-0 items-center justify-between gap-3 lg:justify-end">
          <span className="text-xs text-[#8b93a3]">
            {site.isActive ? 'Enabled' : 'Paused'}
          </span>

          <motion.button
            type="button"
            role="switch"
            aria-checked={Boolean(site.isActive)}
            aria-label={`Toggle scheduled audits for ${site.hostname}`}
            disabled={toggling}
            whileTap={{ scale: 0.94 }}
            onClick={handleToggleMonitoring}
            className={`relative flex h-6 w-11 items-center rounded-full border p-0.5 transition-colors disabled:opacity-50 ${
              site.isActive
                ? 'border-[#4d8dff]/50 bg-[#2f7bff]/35'
                : 'border-white/15 bg-white/[0.06]'
            }`}
          >
            <motion.span
              layout
              transition={SPRING_SNAPPY}
              className={`h-4 w-4 rounded-full shadow-sm ${
                site.isActive
                  ? 'ml-auto bg-[#7fabff] shadow-[0_0_10px_rgba(77,141,255,0.8)]'
                  : 'mr-auto bg-[#8b93a3]'
              }`}
            />
          </motion.button>
        </div>
      </div>
    </motion.div>
  );
}

export default function Settings() {
  const { user, updateProfile } = useAuth();
  const [activeTab, setActiveTab] = useState('all');

  // Profile form state
  const [name, setName] = useState(user?.name || '');
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileMessage, setProfileMessage] = useState('');
  const [profileError, setProfileError] = useState('');

  // Security password form state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordSaving, setPasswordSaving] = useState(false);
  const [passwordMessage, setPasswordMessage] = useState('');
  const [passwordError, setPasswordError] = useState('');

  // Loaded data state
  const [subscription, setSubscription] = useState(null);
  const [upgradeOpen, setUpgradeOpen] = useState(false);
  const [upgradeNotice, setUpgradeNotice] = useState('');
  const [sessions, setSessions] = useState([]);
  const [websites, setWebsites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshingSessions, setRefreshingSessions] = useState(false);
  const [revokingSessions, setRevokingSessions] = useState(false);
  const [sessionMessage, setSessionMessage] = useState('');
  const [sessionError, setSessionError] = useState('');

  useEffect(() => {
    let active = true;

    const loadAll = async () => {
      const [subRes, sessRes, sitesRes] = await Promise.allSettled([
        api.get('/subscriptions/me'),
        api.get('/auth/sessions'),
        api.get('/websites'),
      ]);

      if (!active) return;

      if (subRes.status === 'fulfilled') {
        setSubscription(subRes.value.data.data);
      }

      if (sessRes.status === 'fulfilled') {
        setSessions(sessRes.value.data.data.sessions || []);
      } else {
        setSessionError('Unable to load active sessions.');
      }

      if (sitesRes.status === 'fulfilled') {
        setWebsites(sitesRes.value.data.websites || []);
      }

      setLoading(false);
    };

    loadAll();

    return () => {
      active = false;
    };
  }, []);

  const reloadSessions = useCallback(async () => {
    try {
      setRefreshingSessions(true);
      setSessionError('');
      const response = await api.get('/auth/sessions');
      setSessions(response.data.data.sessions || []);
    } catch {
      setSessionError('Unable to refresh active sessions.');
    } finally {
      setRefreshingSessions(false);
    }
  }, []);

  const handleProfileSubmit = async (event) => {
    event.preventDefault();
    setProfileError('');
    setProfileMessage('');

    const trimmed = name.trim();
    if (trimmed.length < 2) {
      setProfileError('Name must be at least 2 characters.');
      return;
    }

    try {
      setProfileSaving(true);
      const updated = await updateProfile({ name: trimmed });
      setName(updated.name);
      setProfileMessage('Display name updated.');
    } catch (err) {
      setProfileError(
        err.response?.data?.message || 'Unable to update your profile.'
      );
    } finally {
      setProfileSaving(false);
    }
  };

  const handlePasswordSubmit = async (event) => {
    event.preventDefault();
    setPasswordError('');
    setPasswordMessage('');

    if (newPassword.length < 8) {
      setPasswordError('New password must be at least 8 characters.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordError('New password and confirmation do not match.');
      return;
    }

    try {
      setPasswordSaving(true);
      const response = await api.post('/auth/change-password', {
        currentPassword,
        newPassword,
      });

      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setPasswordMessage(
        response.data.message || 'Password updated successfully.'
      );
      await reloadSessions();
    } catch (err) {
      setPasswordError(
        err.response?.data?.message || 'Unable to update password.'
      );
    } finally {
      setPasswordSaving(false);
    }
  };

  const handleRevokeOtherSessions = async () => {
    try {
      setRevokingSessions(true);
      setSessionError('');
      setSessionMessage('');

      const response = await api.post('/auth/logout-other-sessions');
      setSessionMessage(response.data.message);
      await reloadSessions();
    } catch (err) {
      setSessionError(
        err.response?.data?.message || 'Unable to sign out other sessions.'
      );
    } finally {
      setRevokingSessions(false);
    }
  };

  const handleWebsiteUpdated = (updatedSite) => {
    setWebsites((prev) =>
      prev.map((item) => (item._id === updatedSite._id ? updatedSite : item))
    );
  };

  const otherSessionsCount = sessions.filter((s) => !s.isCurrent).length;
  const activeMonitorsCount = websites.filter((w) => w.isActive).length;
  const showAccount = activeTab === 'all' || activeTab === 'account';
  const showMonitoring = activeTab === 'all' || activeTab === 'monitoring';

  return (
    <div className="space-y-5 p-4 pb-10 sm:p-6">
      {/* Header + Filter Pills */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.32, ease: EASE_OUT }}
        className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center"
      >
        <div>
          <h1 className="text-lg font-semibold tracking-tight text-white">Settings</h1>
          <p className="mt-0.5 text-xs text-[#8b93a3]">
            Account profile, password security, sessions, and monitoring controls
          </p>
        </div>

        <div className="inline-flex w-fit rounded-xl border border-white/[0.08] bg-[#070a11] p-1">
          {TABS.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <motion.button
                key={tab.id}
                type="button"
                whileTap={{ scale: 0.96 }}
                onClick={() => setActiveTab(tab.id)}
                className={`relative rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                  active ? 'text-white' : 'text-[#8b93a3] hover:text-white'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="settings-tab-pill"
                    transition={SPRING_SNAPPY}
                    className="absolute inset-0 rounded-lg border border-[#4d8dff]/30 bg-[#2f7bff]/20"
                  />
                )}
                <span className="relative z-10">{tab.label}</span>
              </motion.button>
            );
          })}
        </div>
      </motion.div>

      {/* Summary strip */}
      <div className="grid gap-4 sm:grid-cols-3">
        <motion.div
          custom={0}
          initial="hidden"
          animate="visible"
          variants={CARD_VARIANTS}
          whileHover={{ y: -3 }}
          onMouseMove={trackPointer}
          className="spot ws-card trace-line rounded-xl px-5 py-4"
        >
          <p className="text-xs text-[#8b93a3]">Active plan</p>
          <div className="mt-2 flex items-center justify-between gap-2">
            <span className="text-xl font-semibold tracking-tight text-white">
              {loading ? '—' : subscription?.planName || 'Free'}
            </span>
            <div className="flex items-center gap-2.5">
              {!loading && subscription?.plan === 'free' && (
                <button
                  type="button"
                  onClick={() => {
                    setUpgradeNotice('');
                    setUpgradeOpen(true);
                  }}
                  className="ws-primary inline-flex h-6 items-center gap-1 rounded px-2 text-[11px] font-medium"
                >
                  Upgrade
                </button>
              )}
              <Link
                to="/billing"
                className="inline-flex items-center gap-1 text-xs text-[#7fabff] hover:text-white"
              >
                <CreditCard size={12} /> Manage
              </Link>
            </div>
          </div>
          {upgradeNotice && (
            <p className="mt-2 text-[11px] text-emerald-300">{upgradeNotice}</p>
          )}
        </motion.div>

        <motion.div
          custom={1}
          initial="hidden"
          animate="visible"
          variants={CARD_VARIANTS}
          whileHover={{ y: -3 }}
          onMouseMove={trackPointer}
          className="spot ws-card trace-line rounded-xl px-5 py-4"
        >
          <p className="text-xs text-[#8b93a3]">Active sessions</p>
          <p className="mt-2 text-2xl font-semibold tracking-tight tabular-nums text-white">
            {loading ? '—' : <AnimatedNumber value={sessions.length} />}
          </p>
        </motion.div>

        <motion.div
          custom={2}
          initial="hidden"
          animate="visible"
          variants={CARD_VARIANTS}
          whileHover={{ y: -3 }}
          onMouseMove={trackPointer}
          className="spot ws-card trace-line rounded-xl px-5 py-4"
        >
          <p className="text-xs text-[#8b93a3]">Scheduled monitors</p>
          <p className="mt-2 text-2xl font-semibold tracking-tight tabular-nums text-[#7fabff]">
            {loading ? '—' : (
              <>
                <AnimatedNumber value={activeMonitorsCount} />
                <span className="text-sm font-normal text-[#8b93a3]">
                  {' '}/ {websites.length}
                </span>
              </>
            )}
          </p>
        </motion.div>
      </div>

      {/* Account & Security Section */}
      <AnimatePresence mode="popLayout">
        {showAccount && (
          <motion.div
            key="account-security-grid"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.28, ease: EASE_OUT }}
            className="grid gap-5 lg:grid-cols-2"
          >
            {/* Profile card */}
            <motion.section
              onMouseMove={trackPointer}
              whileHover={{ y: -2 }}
              className="spot ws-card trace-line flex flex-col justify-between rounded-xl p-5"
            >
              <div>
                <div className="mb-4 flex items-center justify-between border-b border-white/[0.08] pb-3.5">
                  <div className="flex items-center gap-2.5">
                    <span className="rim flex h-8 w-8 items-center justify-center rounded-lg text-[#7fabff]">
                      <User size={15} />
                    </span>
                    <div>
                      <h2 className="text-sm font-semibold text-white">Profile</h2>
                      <p className="text-[11px] text-[#8b93a3]">Account identity details</p>
                    </div>
                  </div>
                  <span className="rounded-lg border border-[#4d8dff]/25 bg-[#2f7bff]/10 px-2 py-0.5 text-[11px] capitalize text-[#7fabff]">
                    {user?.role || 'user'}
                  </span>
                </div>

                <form onSubmit={handleProfileSubmit} className="space-y-4">
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-slate-300">
                      Full name
                    </label>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      minLength={2}
                      maxLength={80}
                      required
                      placeholder="Your name"
                      className="h-9 w-full rounded-lg border border-white/[0.1] bg-white/[0.03] px-3 text-xs text-white outline-none transition placeholder:text-[#64748b] focus:border-[#4d8dff]"
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-slate-300">
                      Email address
                    </label>
                    <input
                      type="email"
                      value={user?.email || ''}
                      disabled
                      className="h-9 w-full cursor-not-allowed rounded-lg border border-white/[0.06] bg-white/[0.02] px-3 font-mono text-xs text-[#8b93a3]"
                    />
                  </div>

                  <AnimatePresence>
                    {profileError && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="flex items-center gap-2 overflow-hidden rounded-lg border border-rose-500/25 bg-rose-500/[0.08] px-3 py-2 text-xs text-rose-300"
                      >
                        <AlertCircle size={13} className="shrink-0" />
                        {profileError}
                      </motion.div>
                    )}
                  </AnimatePresence>

                  <AnimatePresence>
                    {profileMessage && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="flex items-center gap-2 overflow-hidden rounded-lg border border-emerald-500/25 bg-emerald-500/[0.08] px-3 py-2 text-xs text-emerald-300"
                      >
                        <CheckCircle2 size={13} className="shrink-0" />
                        {profileMessage}
                      </motion.div>
                    )}
                  </AnimatePresence>

                  <div className="pt-1">
                    <motion.button
                      type="submit"
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.97 }}
                      transition={SPRING_SNAPPY}
                      disabled={profileSaving || name.trim() === (user?.name || '')}
                      className="ws-primary inline-flex h-8 items-center gap-1.5 rounded-lg px-3.5 text-xs font-medium"
                    >
                      {profileSaving ? (
                        <>
                          <LoaderCircle size={13} className="animate-spin" />
                          Saving...
                        </>
                      ) : (
                        <>
                          <Save size={13} />
                          Save profile
                        </>
                      )}
                    </motion.button>
                  </div>
                </form>
              </div>
            </motion.section>

            {/* Change password card */}
            <motion.section
              onMouseMove={trackPointer}
              whileHover={{ y: -2 }}
              className="spot ws-card trace-line rounded-xl p-5"
            >
              <div className="mb-4 flex items-center justify-between border-b border-white/[0.08] pb-3.5">
                <div className="flex items-center gap-2.5">
                  <span className="rim flex h-8 w-8 items-center justify-center rounded-lg text-[#ffc06a]">
                    <KeyRound size={15} />
                  </span>
                  <div>
                    <h2 className="text-sm font-semibold text-white">Password security</h2>
                    <p className="text-[11px] text-[#8b93a3]">Update credentials &amp; revoke other devices</p>
                  </div>
                </div>
              </div>

              <form onSubmit={handlePasswordSubmit} className="space-y-3.5">
                <PasswordInput
                  label="Current password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="Enter current password"
                  autoComplete="current-password"
                />

                <PasswordInput
                  label="New password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Minimum 8 characters"
                  autoComplete="new-password"
                  minLength={8}
                />

                <PasswordInput
                  label="Confirm new password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter new password"
                  autoComplete="new-password"
                  minLength={8}
                />

                <AnimatePresence>
                  {passwordError && (
                    <motion.div
                      initial={{ opacity: 0, height: 0, x: -4 }}
                      animate={{ opacity: 1, height: 'auto', x: [0, -4, 4, -2, 0] }}
                      exit={{ opacity: 0, height: 0 }}
                      className="flex items-center gap-2 overflow-hidden rounded-lg border border-rose-500/25 bg-rose-500/[0.08] px-3 py-2 text-xs text-rose-300"
                    >
                      <AlertCircle size={13} className="shrink-0" />
                      {passwordError}
                    </motion.div>
                  )}
                </AnimatePresence>

                <AnimatePresence>
                  {passwordMessage && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="flex items-center gap-2 overflow-hidden rounded-lg border border-emerald-500/25 bg-emerald-500/[0.08] px-3 py-2 text-xs text-emerald-300"
                    >
                      <CheckCircle2 size={13} className="shrink-0" />
                      {passwordMessage}
                    </motion.div>
                  )}
                </AnimatePresence>

                <div className="pt-1">
                  <motion.button
                    type="submit"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.97 }}
                    transition={SPRING_SNAPPY}
                    disabled={passwordSaving}
                    className="ws-primary inline-flex h-8 items-center gap-1.5 rounded-lg px-3.5 text-xs font-medium"
                  >
                    {passwordSaving ? (
                      <>
                        <LoaderCircle size={13} className="animate-spin" />
                        Updating...
                      </>
                    ) : (
                      <>
                        <ShieldCheck size={13} />
                        Update password
                      </>
                    )}
                  </motion.button>
                </div>
              </form>
            </motion.section>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Monitoring & Active Sessions */}
      <AnimatePresence mode="popLayout">
        {showMonitoring && (
          <motion.div
            key="monitoring-sessions-stack"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.28, ease: EASE_OUT }}
            className="space-y-5"
          >
            {/* Scheduled Website Monitoring */}
            <section className="ws-card overflow-hidden rounded-xl">
              <div className="flex flex-col justify-between gap-2 border-b border-white/[0.08] px-5 py-3.5 sm:flex-row sm:items-center">
                <div className="flex items-center gap-2.5">
                  <Globe size={15} className="text-[#4d8dff]" />
                  <div>
                    <h2 className="text-xs font-semibold text-white">Scheduled Website Monitoring</h2>
                    <p className="text-[11px] text-[#8b93a3]">
                      Pause or resume automatic audits and edit domain labels
                    </p>
                  </div>
                </div>

                <Link
                  to="/websites"
                  className="text-xs text-[#7fabff] transition hover:text-white"
                >
                  Open Websites
                </Link>
              </div>

              {loading ? (
                <div className="divide-y divide-white/[0.06]">
                  {[1, 2].map((item) => (
                    <motion.div
                      key={item}
                      animate={{ opacity: [0.4, 0.8, 0.4] }}
                      transition={{ duration: 1.4, delay: item * 0.1, repeat: Infinity }}
                      className="h-16 bg-[#070a11]"
                    />
                  ))}
                </div>
              ) : websites.length === 0 ? (
                <div className="px-5 py-10 text-center">
                  <p className="text-xs font-medium text-slate-300">No websites connected</p>
                  <p className="mt-1 text-xs text-[#8b93a3]">
                    Add a domain on the Websites page to configure monitoring schedules.
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-white/[0.06]">
                  {websites.map((site, index) => (
                    <WebsiteMonitoringRow
                      key={site._id}
                      site={site}
                      index={index}
                      onUpdated={handleWebsiteUpdated}
                    />
                  ))}
                </div>
              )}
            </section>

            {/* Active Sessions */}
            <section className="ws-card overflow-hidden rounded-xl">
              <div className="flex flex-col justify-between gap-3 border-b border-white/[0.08] px-5 py-3.5 sm:flex-row sm:items-center">
                <div className="flex items-center gap-2.5">
                  <Laptop size={15} className="text-[#4d8dff]" />
                  <div>
                    <h2 className="text-xs font-semibold text-white">Active Sessions</h2>
                    <p className="text-[11px] text-[#8b93a3]">
                      Devices currently authenticated with a refresh session
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.96 }}
                    transition={SPRING_SNAPPY}
                    onClick={reloadSessions}
                    disabled={refreshingSessions}
                    className="ws-secondary inline-flex h-7 items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium"
                  >
                    <RefreshCw size={11} className={refreshingSessions ? 'animate-spin' : ''} />
                    Refresh
                  </motion.button>

                  {otherSessionsCount > 0 && (
                    <motion.button
                      type="button"
                      whileHover={{ scale: 1.03 }}
                      whileTap={{ scale: 0.96 }}
                      transition={SPRING_SNAPPY}
                      onClick={handleRevokeOtherSessions}
                      disabled={revokingSessions}
                      className="inline-flex h-7 items-center gap-1.5 rounded-lg border border-rose-500/30 bg-rose-500/10 px-2.5 text-xs font-medium text-rose-300 transition hover:bg-rose-500/20 disabled:opacity-50"
                    >
                      {revokingSessions ? (
                        <LoaderCircle size={11} className="animate-spin" />
                      ) : (
                        <LogOut size={11} />
                      )}
                      Sign out {otherSessionsCount} other{otherSessionsCount === 1 ? '' : 's'}
                    </motion.button>
                  )}
                </div>
              </div>

              <AnimatePresence>
                {sessionError && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="flex items-center gap-2 overflow-hidden border-b border-white/[0.06] bg-rose-500/[0.08] px-5 py-2.5 text-xs text-rose-300"
                  >
                    <AlertCircle size={13} />
                    {sessionError}
                  </motion.div>
                )}
              </AnimatePresence>

              <AnimatePresence>
                {sessionMessage && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="flex items-center gap-2 overflow-hidden border-b border-white/[0.06] bg-emerald-500/[0.08] px-5 py-2.5 text-xs text-emerald-300"
                  >
                    <CheckCircle2 size={13} />
                    {sessionMessage}
                  </motion.div>
                )}
              </AnimatePresence>

              {loading ? (
                <div className="py-8 text-center text-xs text-[#8b93a3]">
                  Loading active sessions...
                </div>
              ) : sessions.length === 0 ? (
                <div className="py-8 text-center text-xs text-[#8b93a3]">
                  No active refresh sessions recorded.
                </div>
              ) : (
                <div className="divide-y divide-white/[0.06]">
                  {sessions.map((session, idx) => (
                    <motion.div
                      key={session.id}
                      custom={idx}
                      initial="hidden"
                      animate="visible"
                      variants={ROW_VARIANTS}
                      className="flex flex-col justify-between gap-2 px-5 py-3.5 sm:flex-row sm:items-center"
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="text-xs font-medium text-slate-200">
                            {summarizeUserAgent(session.userAgent)}
                          </p>
                          {session.isCurrent && (
                            <span className="rounded border border-[#4d8dff]/30 bg-[#2f7bff]/15 px-1.5 py-0.5 text-[10px] font-medium text-[#7fabff]">
                              Current session
                            </span>
                          )}
                        </div>
                        <p className="mt-0.5 truncate text-[11px] text-[#64748b]">
                          {session.userAgent}
                        </p>
                      </div>

                      <div className="shrink-0 text-left text-[11px] text-[#8b93a3] sm:text-right">
                        <p>Signed in {formatDate(session.createdAt)}</p>
                        <p className="text-[#64748b]">Expires {formatDate(session.expiresAt)}</p>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </section>
          </motion.div>
        )}
      </AnimatePresence>

      <UpgradePlanModal
        open={upgradeOpen}
        onClose={() => setUpgradeOpen(false)}
        currentPlan={subscription?.plan || 'free'}
        pendingPlan={subscription?.pendingPlan || null}
        onVerified={(msg) => {
          setUpgradeNotice(msg);
          api.get('/subscriptions/me').then((res) => setSubscription(res.data.data)).catch(() => {});
        }}
        onActivated={(updatedSub) => {
          setSubscription(updatedSub);
          setUpgradeNotice(`${updatedSub.planName} plan active.`);
        }}
        onDismissed={() => {
          api.get('/subscriptions/me').then((res) => setSubscription(res.data.data)).catch(() => {});
        }}
      />
    </div>
  );
}
