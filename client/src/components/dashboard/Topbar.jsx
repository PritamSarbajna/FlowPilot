import { useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { LogOut, Menu } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { EASE_OUT, SPRING_SNAPPY } from '../../utils/motion';

export default function Topbar({ onMenuClick }) {
  const { user, logout } = useAuth();
  const { pathname } = useLocation();

  const pageName = pathname.startsWith('/admin')
    ? 'User Management'
    : pathname.startsWith('/audits/')
      ? 'Audit Report'
      : pathname.startsWith('/websites/')
        ? 'Website Details'
        : pathname === '/audits'
          ? 'Audits'
          : pathname === '/websites'
            ? 'Websites'
          : pathname === '/billing'
            ? 'Billing'
            : pathname === '/settings'
              ? 'Settings'
              : 'Overview';

  return (
    <motion.header
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: EASE_OUT }}
      className="sticky top-0 z-30 flex h-14 items-center justify-between gap-3 border-b border-white/[0.08] bg-black/75 px-4 backdrop-blur-xl sm:px-6"
    >
      <div className="flex min-w-0 items-center gap-3">
        <motion.button
          type="button"
          whileTap={{ scale: 0.9 }}
          onClick={onMenuClick}
          aria-label="Open navigation menu"
          className="rounded-lg border border-white/10 p-1.5 text-[#8b93a3] transition hover:bg-white/[0.05] hover:text-white lg:hidden"
        >
          <Menu size={16} />
        </motion.button>

        <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-2 text-xs">
          <span className="hidden text-[#8b93a3] sm:inline">FlowPilot</span>
          <span className="hidden text-white/20 sm:inline">/</span>
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={pageName}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.18, ease: EASE_OUT }}
              className="truncate font-medium text-[#f2f4f8]"
            >
              {pageName}
            </motion.span>
          </AnimatePresence>
        </nav>
      </div>

      <div className="flex shrink-0 items-center gap-3">
        <span className="hidden text-xs text-[#8b93a3] sm:inline">
          {user?.name}
        </span>

        <motion.button
          type="button"
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.95 }}
          transition={SPRING_SNAPPY}
          onClick={logout}
          title="Sign out"
          aria-label="Sign out"
          className="ws-secondary flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium"
        >
          <LogOut size={13} />
          <span className="hidden md:inline">Sign out</span>
        </motion.button>
      </div>
    </motion.header>
  );
}
