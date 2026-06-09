import { motion, AnimatePresence } from 'framer-motion';
import { X, Bell, Trash2, Info, AlertTriangle, CheckCircle, XCircle } from 'lucide-react';
import { useDashboardStore } from '../../store/dashboardStore';

const icons = {
  info:    { Icon: Info,          color: '#60a5fa' },
  success: { Icon: CheckCircle,   color: '#10b981' },
  warning: { Icon: AlertTriangle, color: '#f59e0b' },
  error:   { Icon: XCircle,       color: '#ef4444' },
};

export default function NotificationsDrawer() {
  const { activeDrawer, setActiveDrawer, notifications, markNotificationRead, clearNotifications } = useDashboardStore();
  const open = activeDrawer === 'notifications';

  const fmtTime = (iso: string) => {
    try { return new Date(iso).toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit' }); }
    catch { return ''; }
  };

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-40"
            style={{ background: 'rgba(0,0,0,0.4)' }}
            onClick={() => setActiveDrawer(null)}
          />
          {/* Drawer */}
          <motion.div
            initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            className="fixed right-0 top-0 bottom-0 z-50 w-80 flex flex-col"
            style={{ background: 'var(--bg-secondary)', borderLeft: '1px solid var(--border)' }}
          >
            <div className="flex items-center justify-between px-4 py-4 border-b" style={{ borderColor: 'var(--border)' }}>
              <div className="flex items-center gap-2">
                <Bell size={16} style={{ color: 'var(--accent-blue)' }} />
                <span className="font-semibold" style={{ color: 'var(--text-primary)' }}>Notifications</span>
              </div>
              <div className="flex items-center gap-2">
                <button onClick={clearNotifications} className="p-1.5 rounded-lg hover:opacity-80"
                  style={{ color: 'var(--accent-red)', background: 'rgba(239,68,68,0.1)' }}>
                  <Trash2 size={13} />
                </button>
                <button onClick={() => setActiveDrawer(null)} className="p-1.5 rounded-lg hover:opacity-80"
                  style={{ color: 'var(--text-secondary)', background: 'var(--bg-card)' }}>
                  <X size={14} />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-3 space-y-2">
              {notifications.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full gap-3 text-sm" style={{ color: 'var(--text-muted)' }}>
                  <Bell size={32} />
                  No notifications
                </div>
              ) : (
                notifications.map(n => {
                  const { Icon, color } = icons[n.type] || icons.info;
                  return (
                    <motion.div
                      key={n.id}
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      className="p-3 rounded-xl cursor-pointer"
                      style={{
                        background: n.read ? 'var(--bg-card)' : `${color}10`,
                        border: `1px solid ${n.read ? 'var(--border)' : `${color}30`}`,
                        opacity: n.read ? 0.6 : 1
                      }}
                      onClick={() => markNotificationRead(n.id)}
                    >
                      <div className="flex items-start gap-2">
                        <Icon size={14} style={{ color, flexShrink: 0, marginTop: 2 }} />
                        <div className="flex-1 min-w-0">
                          <div className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>{n.title}</div>
                          <div className="text-xs mt-0.5" style={{ color: 'var(--text-secondary)' }}>{n.message}</div>
                          <div className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>{fmtTime(n.timestamp)}</div>
                        </div>
                        {!n.read && (
                          <div className="w-2 h-2 rounded-full shrink-0 mt-1" style={{ background: color }} />
                        )}
                      </div>
                    </motion.div>
                  );
                })
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
