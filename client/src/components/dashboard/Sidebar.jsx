
import { NavLink } from 'react-router-dom';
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
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[260px] flex-col border-r border-white/[0.07] bg-[#0b0e19] transition-transform duration-300 lg:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-[76px] items-center justify-between border-b border-white/[0.07] px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-indigo-600 shadow-lg shadow-violet-500/20">
              <Activity size={20} className="text-white" />
            </div>

            <span className="text-xl font-bold tracking-tight text-white">
              Flow<span className="text-violet-400">Pilot</span>
            </span>
          </div>

          <button
            onClick={onClose}
            className="rounded-lg p-2 text-slate-400 hover:bg-white/5 lg:hidden"
          >
            <X size={19} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-7">
          {groups.map((group) => (
            <div key={group.label} className="mb-8">
              <p className="mb-3 px-3 text-[10px] font-bold tracking-[0.18em] text-slate-600">
                {group.label}
              </p>

              <div className="space-y-1">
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
                            ? 'bg-violet-500/10 font-medium text-violet-300'
                            : 'text-slate-400 hover:bg-white/[0.04] hover:text-white'
                        }`
                      }
                    >
                      {({ isActive }) => (
                        <>
                          {isActive && (
                            <motion.div
                              layoutId="sidebar-active"
                              className="absolute inset-y-2 left-0 w-[3px] rounded-full bg-violet-400"
                              transition={{
                                type: 'spring',
                                stiffness: 350,
                                damping: 30,
                              }}
                            />
                          )}

                          <Icon size={18} />
                          <span>{item.name}</span>

                          {item.name === 'Websites' && (
                            <span className="ml-auto rounded-md bg-white/[0.06] px-2 py-0.5 text-[10px] text-slate-400">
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

        <div className="border-t border-white/[0.07] p-4">
          <NavLink
            to="/billing"
            onClick={onClose}
            className="group block rounded-2xl border border-violet-500/15 bg-gradient-to-br from-violet-500/[0.12] to-indigo-500/[0.05] p-4 transition-all duration-300 hover:border-violet-400/40 hover:shadow-lg hover:shadow-violet-500/10"
          >
            <div className="mb-3 flex items-center gap-2">
              <Sparkles size={16} className="text-violet-300" />
              <span className="text-xs font-semibold text-white">
                FlowPilot Pro
              </span>
            </div>

            <p className="mb-3 text-xs leading-5 text-slate-400">
              Unlock more websites and advanced SEO insights.
            </p>

            <div className="flex items-center gap-1 text-xs font-semibold text-violet-300 transition group-hover:text-violet-200">
              <Zap size={13} />
              <span>Explore plans</span>
            </div>
          </NavLink>

          <p className="mt-4 text-center text-[10px] text-slate-600">
            FLOWPILOT · BUILD YOUR GROWTH
          </p>
        </div>
      </aside>
    </>
  );
}
