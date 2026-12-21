import { Link, NavLink } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  Activity,
  Globe,
  LayoutDashboard,
  Settings,
  FileBarChart,
  Sparkles,
  X,
  Zap,
  ShieldCheck,
} from 'lucide-react';

import { useAuth } from '../../context/AuthContext';
import { trackPointer } from '../../utils/spotlight';

const navigation = [
  {
    label: 'WORKSPACE',
    items: [
      { name: 'Overview', path: '/dashboard', icon: LayoutDashboard },
      { name: 'Websites', path: '/websites', icon: Globe },
      { name: 'Audits', path: '/audits', icon: Activity },
      { name: 'Reports', path: '/reports', icon: FileBarChart, disabled: true },
    ],
  },
  {
    label: 'PREFERENCES',
    items: [
      { name: 'Settings', path: '/settings', icon: Settings, disabled: true },
    ],
  },
];

export default function Sidebar({ open, onClose }) {
  const { user } = useAuth();

  const groups = [...navigation];

  if (user?.role === 'admin') {
    groups.push({
      label: 'ADMINISTRATION',
      items: [
        {
          name: 'User Management',
          path: '/admin',
          icon: ShieldCheck,
        },
      ],
    });
  }

  return (
    <>
      {open && (
        <div
          className="fixed inset-0 z-40 bg-black/75 backdrop-blur-sm lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[260px] flex-col border-r border-white/[0.08] bg-[#05070c]/95 backdrop-blur-xl transition-transform duration-300 lg:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="trace-line flex h-[76px] items-center justify-between border-b border-white/[0.08] px-6">
          <Link to="/" className="group flex items-center gap-3">
            <div className="rim flex h-9 w-9 items-center justify-center rounded-xl transition group-hover:scale-105">
              <Activity size={19} className="text-[#4d8dff]" />
            </div>

            <span className="text-xl font-semibold tracking-tight text-white">
              Flow<span className="text-[#7fabff]">Pilot</span>
            </span>
          </Link>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close sidebar"
            className="rounded-lg p-2 text-slate-400 hover:bg-white/5 lg:hidden"
          >
            <X size={19} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-7">
          {groups.map((group) => (
            <div key={group.label} className="mb-8">
              <p className="mb-3 px-3 text-[10px] font-bold tracking-[0.18em] text-[#64748b]">
                {group.label}
              </p>

              <div className="space-y-1.5">
                {group.items.map((item) => {
                  const Icon = item.icon;

                  if (item.disabled) {
                    return (
                      <div
                        key={item.name}
                        className="flex cursor-not-allowed items-center gap-3 rounded-xl px-3 py-3 text-sm text-slate-600"
                        title="Coming soon"
                      >
                        <Icon size={18} />
                        <span>{item.name}</span>
                        <span className="ml-auto text-[9px] uppercase tracking-wider">
                          Soon
                        </span>
                      </div>
                    );
                  }

                  return (
                    <NavLink
                      key={item.name}
                      to={item.path}
                      end={item.path === '/dashboard' || item.path === '/admin'}
                      onClick={onClose}
                      className={({ isActive }) =>
                        `group relative flex items-center gap-3 rounded-xl px-3 py-3 text-sm transition-all duration-200 ${
                          isActive
                            ? 'bg-gradient-to-r from-[#2f7bff]/15 via-[#2f7bff]/5 to-transparent font-medium text-white'
                            : 'text-[#8b93a3] hover:bg-white/[0.04] hover:text-white'
                        }`
                      }
                    >
                      {({ isActive }) => (
                        <>
                          {isActive && (
                            <motion.div
                              layoutId="sidebar-active"
                              className="absolute inset-y-2 left-0 w-[3px] rounded-full bg-gradient-to-b from-[#ffc06a] to-[#2f7bff] shadow-[0_0_12px_rgba(47,123,255,0.8)]"
                              transition={{
                                type: 'spring',
                                stiffness: 360,
                                damping: 28,
                              }}
                            />
                          )}

                          <Icon
                            size={18}
                            className={isActive ? 'text-[#7fabff]' : 'transition group-hover:text-[#7fabff]'}
                          />
                          <span>{item.name}</span>

                          {item.name === 'Websites' && (
                            <span className="ml-auto rounded-md border border-white/10 bg-white/[0.04] px-2 py-0.5 text-[10px] text-[#8b93a3]">
                              Manage
                            </span>
                          )}
                        </>
                      )}
                    </NavLink>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        <div className="border-t border-white/[0.08] p-4">
          <NavLink
            to="/billing"
            onClick={onClose}
            onMouseMove={trackPointer}
            className="spot rim group block rounded-2xl p-4 transition-all duration-300"
          >
            <div className="mb-2.5 flex items-center gap-2">
              <Sparkles size={15} className="text-[#ffc06a]" />
              <span className="text-xs font-semibold text-white">
                FlowPilot Pro
              </span>
            </div>

            <p className="mb-3 text-xs leading-5 text-[#8b93a3]">
              Unlock more websites and AI-powered SEO insights.
            </p>

            <div className="flex items-center gap-1.5 text-xs font-semibold text-[#7fabff] transition group-hover:text-white">
              <Zap size={13} className="text-[#ffc06a]" />
              <span>Explore plans</span>
            </div>
          </NavLink>

          <p className="mt-4 text-center text-[10px] tracking-[0.16em] text-slate-600">
            FLOWPILOT · SEARCH INTELLIGENCE
          </p>
        </div>
      </aside>
    </>
  );
}
