import { Suspense, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { motion } from 'motion/react';

import Sidebar from '../components/dashboard/Sidebar';
import Topbar from '../components/dashboard/Topbar';
import { WorkspaceSkeleton } from '../components/ui/SuspenseFallback';
import { ScrollProgressBar } from '../components/ui/MotionPrimitives';
import { EASE_OUT } from '../utils/motion';

export default function DashboardLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();

  return (
    <div className="relative min-h-screen overflow-x-clip bg-black text-[#f2f4f8]">
      {/* Cohesive Landing cosmic subtle backdrop inside workspace */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0"
        style={{
          background:
            'radial-gradient(ellipse 65% 32% at 55% 0%, rgba(47,123,255,0.14), transparent 72%), radial-gradient(ellipse 40% 28% at 15% 100%, rgba(255,138,31,0.06), transparent 70%)',
        }}
      />

      <ScrollProgressBar
        className="pointer-events-none fixed inset-x-0 top-0 z-50 h-[2px] lg:left-[236px]"
        barClassName="h-full origin-left bg-gradient-to-r from-[#ffc06a] via-[#7fabff] to-[#2f7bff]"
      />

      <Sidebar
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="relative z-10 flex min-h-screen flex-col lg:pl-[236px]">
        <Topbar onMenuClick={() => setSidebarOpen(true)} />

        <main className="w-full flex-1">
          <Suspense fallback={<WorkspaceSkeleton />}>
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 18, scale: 0.99 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.34, ease: EASE_OUT }}
            >
              <Outlet />
            </motion.div>
          </Suspense>
        </main>
      </div>
    </div>
  );
}
