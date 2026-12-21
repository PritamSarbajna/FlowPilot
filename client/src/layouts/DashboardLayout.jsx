import { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';

import Sidebar from '../components/dashboard/Sidebar';
import Topbar from '../components/dashboard/Topbar';
import { useAuth } from '../context/AuthContext';

export default function DashboardLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const { logout } = useAuth();

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-screen overflow-x-clip bg-black text-[#f2f4f8]">
        {/* Cosmic ambient lighting across dashboard shell */}
        <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
          <div className="cosmic-grid absolute inset-0 opacity-30 [mask-image:radial-gradient(ellipse_at_60%_0%,black_15%,transparent_75%)]" />
          <div className="absolute -top-44 left-1/4 h-[420px] w-[520px] rounded-full bg-[#ff7a1a]/[0.08] blur-[140px]" />
          <div className="absolute -bottom-44 right-1/5 h-[460px] w-[580px] rounded-full bg-[#2f7bff]/[0.12] blur-[150px]" />
        </div>

        <Sidebar
          open={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
        />

        <div className="relative z-10 flex min-h-screen flex-col lg:pl-[260px]">
          <Topbar onMenuClick={() => setSidebarOpen(true)} />

          <main className="mx-auto w-full max-w-[1600px] flex-1 px-5 py-8 sm:px-8 lg:px-10">
            <AnimatePresence mode="wait">
              <motion.div
                key={location.pathname}
                initial={{ opacity: 0, y: 14, filter: 'blur(4px)' }}
                animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                exit={{ opacity: 0, y: -10, filter: 'blur(4px)' }}
                transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              >
                <Outlet />
              </motion.div>
            </AnimatePresence>
          </main>

          <footer className="border-t border-white/[0.08] bg-black/50 px-8 py-5 backdrop-blur-md">
            <div className="mx-auto flex max-w-[1600px] flex-col justify-between gap-2 text-xs text-[#8b93a3] sm:flex-row">
              <span>© 2026 FlowPilot. All rights reserved.</span>
              <button
                type="button"
                onClick={logout}
                className="w-fit text-[#8b93a3] transition hover:text-[#7fabff]"
              >
                Sign out
              </button>
            </div>
          </footer>
        </div>
      </div>
    </MotionConfig>
  );
}
