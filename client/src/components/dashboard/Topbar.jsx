import { Link, useLocation } from 'react-router-dom';
import { LogOut, Menu, Plus } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function Topbar({ onMenuClick }) {
  const { user, logout } = useAuth();
  const { pathname } = useLocation();

  const pageName = pathname.startsWith('/admin')
    ? 'User Management'
    : pathname.startsWith('/audits/')
      ? 'Audit Report'
      : pathname === '/audits'
        ? 'Audits'
        : pathname === '/websites'
          ? 'Websites'
          : pathname === '/billing'
            ? 'Billing'
            : 'Overview';

  return (
    <header className="sticky top-0 z-30 flex h-12 items-center justify-between gap-3 border-b border-neutral-800 bg-[#0a0a0a] px-4 sm:px-6">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Open navigation menu"
          className="rounded border border-neutral-800 p-1 text-neutral-400 transition hover:bg-neutral-900 hover:text-white lg:hidden"
        >
          <Menu size={16} />
        </button>

        <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-2 text-xs">
          <span className="hidden text-neutral-500 sm:inline">FlowPilot</span>
          <span className="hidden text-neutral-700 sm:inline">/</span>
          <span className="truncate font-medium text-neutral-200">{pageName}</span>
        </nav>
      </div>

      <div className="flex shrink-0 items-center gap-2">
        <Link
          to="/websites"
          className="ws-primary inline-flex h-7 items-center gap-1 rounded px-2.5 text-xs font-medium"
        >
          <Plus size={13} />
          <span className="hidden sm:inline">Add website</span>
        </Link>

        <span className="hidden border-l border-neutral-800 pl-2.5 text-xs text-neutral-400 sm:inline">
          {user?.name}
        </span>

        <button
          type="button"
          onClick={logout}
          title="Sign out"
          aria-label="Sign out"
          className="ws-secondary flex h-7 items-center gap-1.5 rounded px-2.5 text-xs font-medium"
        >
          <LogOut size={13} />
          <span className="hidden md:inline">Sign out</span>
        </button>
      </div>
    </header>
  );
}
