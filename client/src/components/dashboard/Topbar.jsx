import { Menu, Bell, Search, ChevronDown } from 'lucide-react';
import { useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function Topbar({ onMenuClick }) {
  const { user } = useAuth();
  const { pathname } = useLocation();

  const pageName = pathname.startsWith('/admin')
    ? 'Admin'
    : pathname.startsWith('/audits/')
      ? 'Audit Report'
      : pathname === '/audits'
        ? 'Audits'
        : pathname === '/websites'
          ? 'Websites'
          : pathname === '/billing'
            ? 'Billing'
            : 'Overview';

  const initials =
    user?.name
      ?.split(' ')
      .map((part) => part[0])
      .join('')
      .slice(0, 2)
      .toUpperCase() || 'U';

  return (
    <header className="sticky top-0 z-30 flex h-[76px] items-center justify-between border-b border-white/[0.08] bg-black/75 px-5 backdrop-blur-xl sm:px-8">
      <div className="flex items-center gap-4">
        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Open navigation menu"
          className="rounded-xl border border-white/10 p-2 text-slate-300 transition hover:bg-white/5 lg:hidden"
        >
          <Menu size={20} />
        </button>

        <div className="hidden items-center gap-2.5 text-sm text-[#8b93a3] sm:flex">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#ffc06a]" />
          <span>Workspace</span>
          <span className="text-slate-600">/</span>
          <span className="font-medium text-white">{pageName}</span>
        </div>

        <div className="relative sm:hidden">
          <span className="text-sm font-semibold text-white">
            FlowPilot
          </span>
        </div>
      </div>

      <div className="flex items-center gap-3 sm:gap-5">
        <div className="hidden h-10 w-56 items-center gap-2 rounded-xl border border-white/[0.08] bg-[#070a10] px-3 md:flex">
          <Search size={16} className="text-[#8b93a3]" />
          <span className="text-xs text-slate-500">Search workspace...</span>
          <span className="ml-auto rounded border border-white/10 px-1.5 py-0.5 text-[10px] text-[#8b93a3]">
            /
          </span>
        </div>

        <button
          type="button"
          aria-label="Notifications"
          className="relative rounded-xl border border-white/[0.08] bg-[#070a10] p-2.5 text-[#8b93a3] transition hover:border-white/20 hover:text-white"
        >
          <Bell size={18} />
        </button>

        <div className="h-7 w-px bg-white/10" />

        <div className="flex items-center gap-3">
          <div className="hidden text-right sm:block">
            <p className="max-w-32 truncate text-xs font-semibold text-white">
              {user?.name}
            </p>
            <p className="text-[10px] text-[#8b93a3]">Workspace member</p>
          </div>

          <div className="rim flex h-9 w-9 items-center justify-center rounded-xl text-xs font-bold text-white">
            {initials}
          </div>

          <ChevronDown size={14} className="hidden text-[#8b93a3] sm:block" />
        </div>
      </div>
    </header>
  );
}
