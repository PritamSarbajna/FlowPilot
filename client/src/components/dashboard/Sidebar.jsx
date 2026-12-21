import { Link, NavLink } from 'react-router-dom';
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
      {open && (
        <div
          className="fixed inset-0 z-40 bg-black/75 lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[228px] flex-col border-r border-neutral-800 bg-[#0a0a0a] transition-transform duration-150 lg:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-12 items-center justify-between border-b border-neutral-800 px-4">
          <Link to="/" className="flex items-center gap-2 text-neutral-100">
            <span className="flex h-6 w-6 items-center justify-center rounded bg-neutral-100 text-neutral-950">
              <Activity size={14} />
            </span>
            <span className="text-[13px] font-semibold tracking-tight">FlowPilot</span>
          </Link>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close navigation menu"
            className="rounded p-1 text-neutral-400 hover:bg-neutral-900 hover:text-white lg:hidden"
          >
            <X size={15} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-2.5 py-4">
          {groups.map((group) => (
            <div key={group.label} className="mb-5">
              <p className="mb-1.5 px-2.5 text-[11px] font-medium text-neutral-500">
                {group.label}
              </p>

              <div className="space-y-0.5">
                {group.items.map((item) => {
                  const Icon = item.icon;

                  if (item.disabled) {
                    return (
                      <div
                        key={item.name}
                        className="flex cursor-not-allowed items-center gap-2.5 rounded px-2.5 py-1.5 text-[13px] text-neutral-600"
                        title="Coming soon"
                      >
                        <Icon size={14} />
                        <span>{item.name}</span>
                        <span className="ml-auto text-[10px] text-neutral-600">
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
                        `flex items-center gap-2.5 rounded px-2.5 py-1.5 text-[13px] transition-colors ${
                          isActive
                            ? 'bg-neutral-900 font-medium text-white'
                            : 'text-neutral-400 hover:bg-neutral-900/60 hover:text-neutral-200'
                        }`
                      }
                    >
                      {({ isActive }) => (
                        <>
                          <Icon
                            size={14}
                            className={isActive ? 'text-white' : 'text-neutral-500'}
                          />
                          <span>{item.name}</span>
                        </>
                      )}
                    </NavLink>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        <div className="border-t border-neutral-800 px-3 py-3 text-xs">
          <p className="truncate font-medium text-neutral-300">{user?.name}</p>
          <p className="truncate text-[11px] text-neutral-500">{user?.email}</p>
        </div>
      </aside>
    </>
  );
}
