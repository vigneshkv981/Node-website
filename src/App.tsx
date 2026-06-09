import { useEffect } from 'react';
import { motion } from 'framer-motion';
import { Activity, PlaySquare, Layers, BarChart2, Globe, Clock } from 'lucide-react';
import { useDashboardStore } from './store/dashboardStore';
import { startMockWebSocket } from './utils/mockWebSocket';
import Topbar from './components/layout/Topbar';
import BrowserPanel from './components/panels/BrowserPanel';
import LogsPanel from './components/panels/LogsPanel';
import TimelinePanel from './components/panels/TimelinePanel';
import MetricsPanel from './components/panels/MetricsPanel';
import HistoryTable from './components/panels/HistoryTable';
import ScreenshotGallery from './components/panels/ScreenshotGallery';
import NotificationsDrawer from './components/panels/NotificationsDrawer';
import StatCard from './components/widgets/StatCard';

function formatAvgRuntime(sec: number) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return m > 0 ? `${m}m ${s}s` : `${s}s`;
}

export default function App() {
  const { theme, stats, status, tickElapsed, resetElapsed } = useDashboardStore();

  useEffect(() => {
    document.documentElement.className = theme === 'light' ? 'light' : '';
  }, [theme]);

  useEffect(() => {
    startMockWebSocket();
  }, []);

  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    if (status === 'running') {
      interval = setInterval(() => tickElapsed(), 1000);
    } else {
      resetElapsed();
    }
    return () => clearInterval(interval);
  }, [status]);

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-primary)' }}>
      <Topbar />
      <NotificationsDrawer />
      <main className="p-4 space-y-4 max-w-screen-2xl mx-auto">
        {/* Stats row */}
        <div className="grid gap-3" style={{ gridTemplateColumns: 'repeat(6, 1fr)' }}>
          <StatCard title="Total Executions" value={stats.totalExecutions}              icon={Activity}   color="#4f7cff" bg="rgba(79,124,255,0.15)"  trend={12} />
          <StatCard title="Running"          value={stats.runningExecutions}            icon={PlaySquare} color="#10b981" bg="rgba(16,185,129,0.15)"  />
          <StatCard title="Failed"           value={stats.failedExecutions}             icon={Layers}     color="#ef4444" bg="rgba(239,68,68,0.15)"   trend={-3} />
          <StatCard title="Passed"           value={stats.passedExecutions}             icon={BarChart2}  color="#8b5cf6" bg="rgba(139,92,246,0.15)"  trend={8} />
          <StatCard title="Avg Runtime"      value={formatAvgRuntime(stats.avgRuntime)} icon={Clock}      color="#f59e0b" bg="rgba(245,158,11,0.15)"  />
          <StatCard title="Browser"          value={stats.browserType}                  icon={Globe}     color="#06b6d4" bg="rgba(6,182,212,0.15)"   />
        </div>

        {/* Main: browser 70% + logs 30% */}
        <div className="grid gap-4" style={{ gridTemplateColumns: '70% 1fr' }}>
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
            <BrowserPanel />
          </motion.div>
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
            <LogsPanel />
          </motion.div>
        </div>

        {/* Timeline */}
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <TimelinePanel />
        </motion.div>

        {/* Bottom: metrics + history + gallery */}
        <div className="grid gap-4" style={{ gridTemplateColumns: '1fr 2fr 1fr' }}>
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}>
            <MetricsPanel />
          </motion.div>
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
            <HistoryTable />
          </motion.div>
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}>
            <ScreenshotGallery />
          </motion.div>
        </div>
      </main>
    </div>
  );
}
