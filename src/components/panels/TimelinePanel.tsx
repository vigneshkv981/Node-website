import { motion } from 'framer-motion';
import { GitBranch, Clock, CheckCircle, XCircle, Loader, Circle } from 'lucide-react';
import { useDashboardStore } from '../../store/dashboardStore';
import type { ExecutionStatus } from '../../types';

const statusIcon = {
  idle: Circle,
  running: Loader,
  waiting: Clock,
  failed: XCircle,
  completed: CheckCircle,
};
const statusColor: Record<ExecutionStatus, string> = {
  idle:      'var(--text-muted)',
  running:   'var(--accent-blue)',
  waiting:   'var(--accent-yellow)',
  failed:    'var(--accent-red)',
  completed: 'var(--accent-green)',
};

function formatDuration(ms: number | null) {
  if (ms === null) return '—';
  if (ms < 1000) return `${ms}ms`;
  return `${(ms / 1000).toFixed(1)}s`;
}

export default function TimelinePanel() {
  const { timeline } = useDashboardStore();

  return (
    <div className="glass flex flex-col h-full" style={{ minHeight: 280 }}>
      {/* Header */}
      <div className="flex items-center gap-2 px-4 py-3 border-b" style={{ borderColor: 'var(--border)' }}>
        <GitBranch size={15} style={{ color: 'var(--accent-blue)' }} />
        <span className="font-semibold text-sm" style={{ color: 'var(--text-primary)' }}>Execution Timeline</span>
        <span className="text-xs px-2 py-0.5 rounded-full ml-auto" style={{ background: 'var(--bg-secondary)', color: 'var(--text-secondary)' }}>
          {timeline.length} steps
        </span>
      </div>

      {/* Table header */}
      <div className="grid grid-cols-12 px-4 py-2 text-xs font-semibold border-b"
        style={{ borderColor: 'var(--border)', color: 'var(--text-muted)', gridTemplateColumns: '3fr 1.5fr 1.5fr 1fr 1fr' }}>
        <span>Step</span>
        <span>Start</span>
        <span>End</span>
        <span>Duration</span>
        <span>Status</span>
      </div>

      {/* Steps */}
      <div className="flex-1 overflow-y-auto">
        {timeline.length === 0 ? (
          <div className="flex items-center justify-center h-full text-sm" style={{ color: 'var(--text-muted)' }}>
            No steps yet — start an execution
          </div>
        ) : (
          [...timeline].reverse().map((step, i) => {
            const Icon = statusIcon[step.status] || Circle;
            const color = statusColor[step.status];
            const fmtTime = (iso: string | null) => iso ? new Date(iso).toLocaleTimeString('en-US', { hour12: false }) : '—';

            return (
              <motion.div
                key={step.id}
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.02, duration: 0.25 }}
                className="grid px-4 py-2.5 border-b text-xs items-center hover:opacity-90 transition-opacity"
                style={{
                  borderColor: 'var(--border)',
                  gridTemplateColumns: '3fr 1.5fr 1.5fr 1fr 1fr',
                  background: step.status === 'running' ? 'rgba(79,124,255,0.05)' : 'transparent',
                }}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <motion.div
                    animate={step.status === 'running' ? { rotate: 360 } : {}}
                    transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
                    style={{ color, flexShrink: 0 }}
                  >
                    <Icon size={13} />
                  </motion.div>
                  <span className="truncate" style={{ color: 'var(--text-primary)' }}>{step.name}</span>
                </div>
                <span className="font-mono" style={{ color: 'var(--text-secondary)' }}>{fmtTime(step.startTime)}</span>
                <span className="font-mono" style={{ color: 'var(--text-secondary)' }}>{fmtTime(step.endTime)}</span>
                <span className="font-mono" style={{ color: 'var(--text-secondary)' }}>{formatDuration(step.duration)}</span>
                <div className="flex items-center">
                  <span
                    className="px-2 py-0.5 rounded-full text-[10px] font-semibold capitalize"
                    style={{ background: `${color}18`, color }}
                  >
                    {step.status}
                  </span>
                </div>
              </motion.div>
            );
          })
        )}
      </div>
    </div>
  );
}
