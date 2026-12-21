import { motion } from 'motion/react';
import { Activity, Globe, LogOut, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { trackPointer } from '../utils/spotlight';

export default function Dashboard() {
  const { user, logout } = useAuth();

  return (
    <div className="min-h-screen bg-black text-[#f2f4f8]">
      <header className="flex items-center justify-between border-b border-white/10 bg-black/70 px-6 py-5 backdrop-blur-xl">
        <div className="flex items-center gap-3">
          <div className="rim flex h-9 w-9 items-center justify-center rounded-xl">
            <Activity className="text-[#4d8dff]" size={20} />
          </div>
          <span className="text-xl font-semibold">
            Flow<span className="text-[#7fabff]">Pilot</span>
          </span>
        </div>

        <button
          type="button"
          onClick={logout}
          className="flex items-center gap-2 rounded-xl border border-white/15 px-3.5 py-2 text-sm text-[#8b93a3] transition hover:border-white/30 hover:text-white"
        >
          <LogOut size={16} />
          Logout
        </button>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#7fabff]">
            YOUR WORKSPACE
          </p>

          <h1 className="text-4xl font-semibold tracking-tight">
            Welcome back, {user?.name}.
          </h1>

          <p className="mt-3 text-[#8b93a3]">
            Your website intelligence workspace is ready.
          </p>
        </motion.div>

        <div className="mt-12 grid gap-5 sm:grid-cols-3">
          {[
            {
              title: 'Websites',
              value: '0',
              icon: Globe,
              description: 'No websites added yet',
              color: 'text-[#4d8dff]',
            },
            {
              title: 'Audits',
              value: '0',
              icon: Activity,
              description: 'No audits performed',
              color: 'text-[#ffc06a]',
            },
            {
              title: 'AI Insights',
              value: '0',
              icon: Sparkles,
              description: 'Waiting for your first audit',
              color: 'text-emerald-300',
            },
          ].map((item, index) => {
            const Icon = item.icon;

            return (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 25 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                onMouseMove={trackPointer}
                className="spot dashboard-card trace-line"
              >
                <Icon className={`${item.color} mb-5`} size={24} />
                <p className="text-sm text-[#8b93a3]">{item.title}</p>
                <h2 className="mt-2 text-4xl font-bold text-white">{item.value}</h2>
                <p className="mt-3 text-xs text-slate-500">{item.description}</p>
              </motion.div>
            );
          })}
        </div>

        <div onMouseMove={trackPointer} className="spot dashboard-card mt-10">
          <h2 className="text-xl font-semibold">Your first website</h2>
          <p className="mt-2 text-sm text-[#8b93a3]">
            Soon, you&apos;ll be able to scan websites, discover SEO issues
            and receive AI-powered recommendations here.
          </p>
        </div>
      </main>
    </div>
  );
}
