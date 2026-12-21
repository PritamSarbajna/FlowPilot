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
        : 'Overview';

  const initials = user?.name
    ?.split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase() || 'U';

  return (
    <header className="sticky top-0 z-30 flex h-[76px] items-center justify-between border-b border-white/[0.07] bg-[#080b14]/85 px-5 backdrop-blur-xl sm:px-8">
      <div className="flex items-center gap-4">
        <button
          onClick={onMenuClick}
          className="rounded-xl border border-white/10 p-2 text-slate-300 hover:bg-white/5 lg:hidden"
        >
          <Menu size={20} />
        </button>

        <div className="hidden items-center gap-2 text-sm text-slate-500 sm:flex">
          <span>Workspace</span>
          <span>/</span>
          <span className="font-medium text-slate-200">{pageName}</span>
        </div>

        <div className="relative sm:hidden">
          <span className="text-sm font-semibold text-white">
            FlowPilot
          </span>
        </div>
      </div>

      <div className="flex items-center gap-3 sm:gap-5">
        <div className="hidden h-10 w-56 items-center gap-2 rounded-xl border border-white/[0.08] bg-white/[0.025] px-3 md:flex">
          <Search size={16} className="text-slate-500" />
          <span className="text-xs text-slate-600">Search workspace...</span>
          <span className="ml-auto rounded border border-white/10 px-1.5 py-0.5 text-[10px] text-slate-500">
            /
          </span>
        </div>

        <button
          type="button"
          aria-label="Notifications"
          className="relative rounded-xl border border-white/[0.08] p-2.5 text-slate-400 transition hover:bg-white/5 hover:text-white"
        >
          <Bell size={18} />
        </button>

        <div className="h-7 w-px bg-white/10" />

        <div className="flex items-center gap-3">
          <div className="hidden text-right sm:block">
            <p className="max-w-32 truncate text-xs font-semibold text-white">
              {user?.name}
            </p>
            <p className="text-[10px] text-slate-500">Workspace member</p>
          </div>

          <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-violet-400/30 bg-gradient-to-br from-violet-500/30 to-indigo-500/30 text-xs font-bold text-violet-200">
            {initials}
          </div>

          <ChevronDown size={14} className="hidden text-slate-500 sm:block" />
        </div>
      </div>
    </header>
  );
}