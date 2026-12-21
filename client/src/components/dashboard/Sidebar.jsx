import { Link, NavLink } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  Activity,
  Globe,
  LayoutDashboard,
  Settings,
  FileBarChart,
  X,
  ShieldCheck,
  CreditCard,
} from 'lucide-react';

import { useAuth } from '../../context/AuthContext';
import { EASE_OUT, SPRING_BOUNCY, SPRING_SNAPPY } from '../../utils/motion';

const navigation = [
  {
    label: 'Workspace',
    items: [
      { name: 'Overview', path: '/dashboard', icon: LayoutDashboard },
      { name: 'Websites', path: '/websites', icon: Globe },
      { name: 'Audits', path: '/audits', icon: Activity },
      { name: 'Billing', path: '/billing', icon: CreditCard },
      { name: 'Reports', path: '/reports', icon: FileBarChart, disabled: true },
    ],
  },
  {
    label: 'Preferences',
    items: [
      { name: 'Settings', path: '/settings', icon: Settings, disabled: true },
    ],
  },
];

function SidebarContent({ groups, user, onClose, layoutSuffix }) {
  return (
    <>
      <div className="trace-line flex h-14 items-center justify-between border-b border-white/[0.08] px-4">
        <Link to="/" className="group flex items-center gap-2.5 text-white">
          <motion.span
            whileHover={{ scale: 1.1, rotate: 8 }}
            whileTap={{ scale: 0.94 }}
            transition={SPRING_BOUNCY}
            className="rim flex h-7 w-7 items-center justify-center rounded-lg text-[#4d8dff]"
          >
            <Activity size={15} />
          </motion.span>
          <span className="text-sm font-semibold tracking-tight">
            Flow<span className="text-[#7fabff]">Pilot</span>
          </span>
        </Link>

        {onClose && (
          <motion.button
            type="button"
            whileTap={{ scale: 0.88 }}
            onClick={onClose}
            aria-label="Close navigation menu"
            className="rounded-lg p-1.5 text-[#8b93a3] hover:bg-white/[0.06] hover:text-white lg:hidden"
          >
            <X size={16} />
          </motion.button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto px-3 py-5">
        {groups.map((group, groupIdx) => (
          <div key={group.label} className="mb-6">
            <p className="mb-2 px-2.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#64748b]">
              {group.label}
            </p>

            <div className="space-y-1">
              {group.items.map((item, itemIdx) => {
                const Icon = item.icon;

                if (item.disabled) {
                  return (
                    <div
                      key={item.name}
                      className="flex cursor-not-allowed items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] text-slate-600"
                      title="Coming soon"
                    >
                      <Icon size={15} />
                      <span>{item.name}</span>
                      <span className="ml-auto rounded border border-white/[0.06] px-1.5 py-0.5 text-[9px] uppercase tracking-wider text-slate-600">
                        Soon
                      </span>
                    </div>
                  );
                }

                return (
                  <motion.div
                    key={item.name}
                    initial={{ opacity: 0, x: -14 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{
                      delay: groupIdx * 0.08 + itemIdx * 0.045,
                      duration: 0.34,
                      ease: EASE_OUT,
                    }}
                    whileHover={{ x: 4 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <NavLink
                      to={item.path}
                      end={item.path === '/dashboard' || item.path === '/admin'}
                      onClick={onClose}
                      className={({ isActive }) =>
                        `relative flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] transition-colors ${
                          isActive
                            ? 'font-medium text-white'
                            : 'text-[#8b93a3] hover:bg-white/[0.04] hover:text-slate-200'
                        }`
                      }
                    >
                      {({ isActive }) => (
                        <>
                          {isActive && (
                            <motion.span
                              layoutId={`sidebar-pill-${layoutSuffix}`}
                              transition={SPRING_SNAPPY}
                              className="absolute inset-0 rounded-lg border border-[#4d8dff]/25 bg-gradient-to-r from-[#2f7bff]/20 via-[#2f7bff]/8 to-transparent"
                            />
                          )}
                          {isActive && (
                            <motion.span
                              layoutId={`sidebar-bar-${layoutSuffix}`}
                              transition={SPRING_SNAPPY}
                              className="absolute inset-y-1.5 left-0 w-[3px] rounded-full bg-gradient-to-b from-[#ffc06a] to-[#2f7bff] shadow-[0_0_12px_rgba(47,123,255,0.8)]"
                            />
                          )}
                          <Icon
                            size={15}
                            className={`relative z-10 ${isActive ? 'text-[#7fabff]' : 'text-[#64748b]'}`}
                          />
                          <span className="relative z-10">{item.name}</span>
                        </>
                      )}
                    </NavLink>
                  </motion.div>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.25 }}
        className="border-t border-white/[0.08] px-4 py-3.5 text-xs"
      >
        <p className="truncate font-medium text-slate-200">{user?.name}</p>
        <p className="truncate text-[11px] text-[#8b93a3]">{user?.email}</p>
      </motion.div>
    </>
  );
}

export default function Sidebar({ open, onClose }) {
  const { user } = useAuth();

  const groups = [...navigation];

  if (user?.role === 'admin') {
    groups.push({
      label: 'Administration',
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
      {/* Desktop persistent rail */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[236px] flex-col border-r border-white/[0.08] bg-[#05070c]/95 backdrop-blur-xl lg:flex">
        <SidebarContent
          groups={groups}
          user={user}
          layoutSuffix="desktop"
        />
      </aside>

      {/* Mobile animated drawer */}
      <AnimatePresence>
        {open && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.22 }}
              className="fixed inset-0 bg-black/75 backdrop-blur-xs"
              onClick={onClose}
            />

            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={SPRING_SNAPPY}
              className="fixed inset-y-0 left-0 flex w-[236px] flex-col border-r border-white/[0.08] bg-[#05070c]/95 backdrop-blur-xl"
            >
              <SidebarContent
                groups={groups}
                user={user}
                onClose={onClose}
                layoutSuffix="mobile"
              />
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
