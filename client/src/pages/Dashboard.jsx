import { motion } from 'motion/react';
import { Activity, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { EASE_OUT, SPRING_SNAPPY } from '../utils/motion';

export default function Dashboard() {
  const { user, logout } = useAuth();

  return (
    <div className="min-h-screen bg-black text-[#f2f4f8]">
      <header className="flex h-14 items-center justify-between border-b border-white/[0.08] bg-black/75 px-6 backdrop-blur-xl">
        <div className="flex items-center gap-2.5">
          <span className="rim flex h-7 w-7 items-center justify-center rounded-lg text-[#4d8dff]">
            <Activity size={15} />
          </span>
          <span className="text-sm font-semibold">
            Flow<span className="text-[#7fabff]">Pilot</span>
          </span>
        </div>

        <motion.button
          type="button"
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.96 }}
          transition={SPRING_SNAPPY}
          onClick={logout}
          className="ws-secondary flex h-8 items-center gap-1.5 rounded-lg px-3 text-xs font-medium"
        >
          <LogOut size={13} />
          Sign out
        </motion.button>
      </header>

      <motion.main
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: EASE_OUT }}
        className="p-6"
      >
        <div className="ws-card trace-line rounded-xl p-6">
          <h1 className="text-base font-semibold text-white">
            Welcome, {user?.name}.
          </h1>
          <p className="mt-1 text-xs text-[#8b93a3]">
            Your FlowPilot workspace is active.
          </p>
        </div>
      </motion.main>
    </div>
  );
}
