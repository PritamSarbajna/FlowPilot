import { Activity, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Dashboard() {
  const { user, logout } = useAuth();

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-neutral-100">
      <header className="flex h-12 items-center justify-between border-b border-neutral-800 px-6">
        <div className="flex items-center gap-2">
          <span className="flex h-6 w-6 items-center justify-center rounded bg-neutral-100 text-neutral-950">
            <Activity size={14} />
          </span>
          <span className="text-[13px] font-semibold">FlowPilot</span>
        </div>

        <button
          type="button"
          onClick={logout}
          className="ws-secondary flex h-7 items-center gap-1.5 rounded px-2.5 text-xs font-medium"
        >
          <LogOut size={13} />
          Sign out
        </button>
      </header>

      <main className="border-b border-neutral-800 px-6 py-8">
        <h1 className="text-base font-semibold text-white">
          Welcome, {user?.name}.
        </h1>
        <p className="mt-1 text-xs text-neutral-500">
          Your FlowPilot workspace is active.
        </p>
      </main>
    </div>
  );
}
