import { motion, AnimatePresence } from 'framer-motion';
import { Monitor, Globe, Clock, Activity, AlertCircle, CheckCircle, Loader, Pause } from 'lucide-react';
import { useDashboardStore } from '../../store/dashboardStore';
import type { ExecutionStatus } from '../../types';

function formatTime(s: number) {
  const m = Math.floor(s / 60).toString().padStart(2, '0');
  const sec = (s % 60).toString().padStart(2, '0');
  return `${m}:${sec}`;
}

const STATUS_CONFIG: Record<ExecutionStatus, { label: string; color: string; bg: string; Icon: typeof Activity }> = {
  idle:      { label: 'Idle',      color: '#8892b0', bg: 'rgba(136,146,176,0.15)', Icon: Pause },
  running:   { label: 'Running',   color: '#4f7cff', bg: 'rgba(79,124,255,0.15)',  Icon: Loader },
  waiting:   { label: 'Waiting',   color: '#f59e0b', bg: 'rgba(245,158,11,0.15)',  Icon: Clock },
  failed:    { label: 'Failed',    color: '#ef4444', bg: 'rgba(239,68,68,0.15)',   Icon: AlertCircle },
  completed: { label: 'Completed', color: '#10b981', bg: 'rgba(16,185,129,0.15)',  Icon: CheckCircle },
};

export default function BrowserPanel() {
  const { status, currentStep, progress, currentUrl, pageTitle, screenshot, elapsedSeconds } = useDashboardStore();
  const cfg = STATUS_CONFIG[status];
  const { Icon, label, color, bg } = cfg;

  return (
    <div className="glass flex flex-col h-full" style={{ minHeight: 480 }}>
      {/* Panel header */}
      <div className="flex items-center justify-between px-4 py-3 border-b" style={{ borderColor: 'var(--border)' }}>
        <div className="flex items-center gap-2">
          <Monitor size={16} style={{ color: 'var(--accent-blue)' }} />
          <span className="font-semibold text-sm" style={{ color: 'var(--text-primary)' }}>Live Browser</span>
          {status === 'running' && (
            <motion.div
              animate={{ opacity: [1, 0.3, 1] }}
              transition={{ repeat: Infinity, duration: 1.2 }}
              className="w-2 h-2 rounded-full"
              style={{ background: '#ef4444' }}
            />
          )}
        </div>
        <div className="flex items-center gap-3">
          {/* Status badge */}
          <motion.div
            key={status}
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium"
            style={{ background: bg, color, border: `1px solid ${color}44` }}
          >
            <motion.div animate={status === 'running' ? { rotate: 360 } : {}} transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}>
              <Icon size={12} />
            </motion.div>
            {label}
          </motion.div>
          {/* Timer */}
          <div className="flex items-center gap-1.5 text-xs font-mono" style={{ color: 'var(--text-secondary)' }}>
            <Clock size={12} />
            {formatTime(elapsedSeconds)}
          </div>
        </div>
      </div>

      {/* Screenshot area */}
      <div className="relative flex-1 overflow-hidden" style={{ background: '#0a0e1a', minHeight: 320 }}>
        <AnimatePresence mode="wait">
          {screenshot ? (
            <motion.img
              key={screenshot.slice(-20)}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              src={screenshot}
              alt="Live screenshot"
              className="w-full h-full object-cover"
              style={{ maxHeight: 380 }}
            />
          ) : (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="absolute inset-0 flex flex-col items-center justify-center gap-3"
            >
              <motion.div
                animate={{ scale: [1, 1.05, 1], opacity: [0.3, 0.6, 0.3] }}
                transition={{ repeat: Infinity, duration: 2 }}
              >
                <Monitor size={48} style={{ color: 'var(--text-muted)' }} />
              </motion.div>
              <p className="text-sm" style={{ color: 'var(--text-muted)' }}>Waiting for execution to start...</p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Progress overlay */}
        {status === 'running' && (
          <div className="absolute bottom-0 left-0 right-0">
            <motion.div
              className="h-1"
              style={{ background: 'var(--gradient)', width: `${progress}%`, transition: 'width 0.5s ease' }}
            />
          </div>
        )}
      </div>

      {/* Current step + URL info */}
      <div className="px-4 py-3 border-t space-y-2" style={{ borderColor: 'var(--border)' }}>
        {/* Step */}
        <div className="flex items-center gap-2">
          <Activity size={13} style={{ color: 'var(--accent-blue)', flexShrink: 0 }} />
          <AnimatePresence mode="wait">
            <motion.span
              key={currentStep}
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              className="text-sm font-medium truncate"
              style={{ color: 'var(--text-primary)' }}
            >
              {currentStep}
            </motion.span>
          </AnimatePresence>
          <span className="ml-auto text-xs font-mono shrink-0" style={{ color: 'var(--accent-blue)' }}>{progress}%</span>
        </div>

        {/* URL + Title */}
        <div className="flex items-center gap-2">
          <Globe size={13} style={{ color: 'var(--text-muted)', flexShrink: 0 }} />
          <span className="text-xs truncate" style={{ color: 'var(--text-secondary)' }}>
            {currentUrl || '—'} {pageTitle ? `· ${pageTitle}` : ''}
          </span>
        </div>

        {/* Progress bar */}
        <div className="h-1.5 rounded-full overflow-hidden" style={{ background: 'var(--bg-secondary)' }}>
          <motion.div
            className="h-full rounded-full"
            style={{ background: 'var(--gradient)' }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.6, ease: 'easeOut' }}
          />
        </div>
      </div>
    </div>
  );
}
