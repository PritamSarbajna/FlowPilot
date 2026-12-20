
import { motion } from 'motion/react';
import { Activity, Globe, LogOut, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Dashboard() {
  const { user, logout } = useAuth();

  return (
    <div className="min-h-screen bg-[#080B14] text-white">

      <header className="border-b border-white/10 px-6 py-5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Activity className="text-violet-400" size={25} />
          <span className="text-xl font-bold">
            Flow<span className="text-violet-400">Pilot</span>
          </span>
        </div>

        <button
          onClick={logout}
          className="flex items-center gap-2 text-sm text-slate-400 hover:text-white"
        >
          <LogOut size={17} />
          Logout
        </button>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-12">

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <p className="text-violet-400 text-sm mb-2">
            YOUR WORKSPACE
          </p>

          <h1 className="text-4xl font-bold">
            Welcome back, {user?.name}.
          </h1>

          <p className="text-slate-400 mt-3">
            Your website intelligence workspace is ready.
          </p>
        </motion.div>

        <div className="grid sm:grid-cols-3 gap-5 mt-12">

          {[
            {
              title: 'Websites',
              value: '0',
              icon: Globe,
              description: 'No websites added yet',
            },
            {
              title: 'Audits',
              value: '0',
              icon: Activity,
              description: 'No audits performed',
            },
            {
              title: 'AI Insights',
              value: '0',
              icon: Sparkles,
              description: 'Waiting for your first audit',
            },
          ].map((item, index) => {
            const Icon = item.icon;

            return (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 25 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.12 }}
                className="dashboard-card"
              >
                <Icon className="text-violet-400 mb-5" size={25} />
                <p className="text-slate-400 text-sm">{item.title}</p>
                <h2 className="text-4xl font-bold mt-2">{item.value}</h2>
                <p className="text-xs text-slate-500 mt-3">{item.description}</p>
              </motion.div>
            );
          })}

        </div>

        <div className="mt-10 dashboard-card">
          <h2 className="text-xl font-semibold">Your first website</h2>
          <p className="text-slate-400 text-sm mt-2">
            Soon, you'll be able to scan websites, discover SEO issues
            and receive AI-powered recommendations here.
          </p>
        </div>

      </main>
    </div>
  );
}
