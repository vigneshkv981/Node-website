import { motion } from 'framer-motion';
import { Bell, Search, Sun, Moon, Wifi, WifiOff, Settings, Activity, ChevronDown } from 'lucide-react';
import { useDashboardStore } from '../../store/dashboardStore';

export default function Topbar() {
  const { wsConnected, theme, toggleTheme, notifications, globalSearch, setGlobalSearch, setActiveDrawer } = useDashboardStore();
  const unread = notifications.filter(n => !n.read).length;

  return (
    <motion.header
      initial={{ y: -60, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.4 }}
      className="glass glow sticky top-0 z-50 flex items-center justify-between px-6 py-3"
      style={{ borderRadius: 0, borderLeft: 'none', borderRight: 'none', borderTop: 'none' }}
    >
      {/* Logo */}
      <div className="flex items-center gap-3">
        <div className="relative">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center"
            style={{ background: 'var(--gradient)' }}>
            <Activity size={18} color="white" />
          </div>
        </div>
        <div>
          <div className="font-bold text-sm tracking-wide" style={{ color: 'var(--text-primary)' }}>
            GRC Monitor
          </div>
          <div className="text-xs" style={{ color: 'var(--text-secondary)' }}>TAMS Selenium Dashboard</div>
        </div>
      </div>

      {/* Search */}
      <div className="flex-1 max-w-sm mx-8">
        <div className="relative">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-muted)' }} />
          <input
            type="text"
            placeholder="Search executions, logs, steps..."
            value={globalSearch}
            onChange={e => setGlobalSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 rounded-lg text-sm outline-none transition-all"
            style={{
              background: 'var(--bg-secondary)',
              border: '1px solid var(--border)',
              color: 'var(--text-primary)',
            }}
          />
        </div>
      </div>

      {/* Right controls */}
      <div className="flex items-center gap-2">
        {/* WS Status */}
        <motion.div
          animate={{ scale: wsConnected ? [1, 1.1, 1] : 1 }}
          transition={{ repeat: wsConnected ? Infinity : 0, duration: 2 }}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium"
          style={{
            background: wsConnected ? 'rgba(16,185,129,0.1)' : 'rgba(239,68,68,0.1)',
            border: `1px solid ${wsConnected ? 'rgba(16,185,129,0.3)' : 'rgba(239,68,68,0.3)'}`,
            color: wsConnected ? 'var(--accent-green)' : 'var(--accent-red)',
          }}
        >
          {wsConnected ? <Wifi size={12} /> : <WifiOff size={12} />}
          {wsConnected ? 'Live' : 'Offline'}
        </motion.div>

        {/* Notifications */}
        <button
          onClick={() => setActiveDrawer('notifications')}
          className="relative p-2 rounded-lg transition-colors hover:bg-opacity-80"
          style={{ color: 'var(--text-secondary)', background: 'var(--bg-card)' }}
        >
          <Bell size={16} />
          {unread > 0 && (
            <motion.span
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className="absolute -top-1 -right-1 w-4 h-4 rounded-full text-xs flex items-center justify-center text-white font-bold"
              style={{ background: 'var(--accent-red)', fontSize: '10px' }}
            >
              {unread}
            </motion.span>
          )}
        </button>

        {/* Theme toggle */}
        <button
          onClick={toggleTheme}
          className="p-2 rounded-lg transition-colors"
          style={{ color: 'var(--text-secondary)', background: 'var(--bg-card)' }}
        >
          {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
        </button>

        {/* Settings */}
        <button
          className="p-2 rounded-lg transition-colors"
          style={{ color: 'var(--text-secondary)', background: 'var(--bg-card)' }}
        >
          <Settings size={16} />
        </button>

        {/* Profile */}
        <div className="flex items-center gap-2 pl-2 cursor-pointer">
          <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white"
            style={{ background: 'var(--gradient)' }}>
            GRC
          </div>
          <ChevronDown size={12} style={{ color: 'var(--text-muted)' }} />
        </div>
      </div>
    </motion.header>
  );
}
