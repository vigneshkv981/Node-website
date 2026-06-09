import { motion } from 'framer-motion';
import { History, Globe } from 'lucide-react';
import { useDashboardStore } from '../../store/dashboardStore';
import type { ExecutionStatus } from '../../types';

const statusBadge = (status: ExecutionStatus) => {
  switch (status) {
    case 'completed': return { color: 'var(--accent-green)', label: 'Passed' };
    case 'failed':    return { color: 'var(--accent-red)',   label: 'Failed' };
    case 'running':   return { color: 'var(--accent-blue)',  label: 'Running' };
    default:          return { color: 'var(--text-muted)',   label: status };
  }
};

export default function HistoryTable() {
  const { history } = useDashboardStore();
  const fmtDate = (iso: string) => {
    try { return new Date(iso).toLocaleString('en-US', { month: 'short', day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false }); }
    catch { return iso; }
  };

  return (
    <div className="glass flex flex-col h-full" style={{ minHeight: 280 }}>
      <div className="flex items-center gap-2 px-4 py-3 border-b" style={{ borderColor: 'var(--border)' }}>
        <History size={15} style={{ color: 'var(--accent-blue)' }} />
        <span className="font-semibold text-sm" style={{ color: 'var(--text-primary)' }}>Execution History</span>
      </div>

      {/* Table header */}
      <div className="grid px-4 py-2 text-xs font-semibold border-b"
        style={{ borderColor: 'var(--border)', color: 'var(--text-muted)', gridTemplateColumns: '2fr 1fr 1fr 1fr 1fr' }}>
        <span>Test Name</span>
        <span>Browser</span>
        <span>Started</span>
        <span>Duration</span>
        <span>Result</span>
      </div>

      <div className="flex-1 overflow-y-auto">
        {history.length === 0 ? (
          <div className="flex items-center justify-center h-full text-sm" style={{ color: 'var(--text-muted)' }}>
            No execution history yet
          </div>
        ) : (
          history.map((r, i) => {
            const { color, label } = statusBadge(r.status);
            return (
              <motion.div
                key={r.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: i * 0.03 }}
                className="grid px-4 py-2.5 text-xs border-b items-center hover:opacity-90 transition-opacity cursor-pointer"
                style={{ borderColor: 'var(--border)', gridTemplateColumns: '2fr 1fr 1fr 1fr 1fr' }}
              >
                <span className="font-medium truncate" style={{ color: 'var(--text-primary)' }}>{r.name}</span>
                <div className="flex items-center gap-1">
                  <Globe size={11} style={{ color: 'var(--text-muted)' }} />
                  <span style={{ color: 'var(--text-secondary)' }}>{r.browser}</span>
                </div>
                <span style={{ color: 'var(--text-secondary)' }}>{fmtDate(r.startTime)}</span>
                <span className="font-mono" style={{ color: 'var(--text-secondary)' }}>
                  {r.duration ? `${r.duration}s` : '—'}
                </span>
                <div>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold"
                    style={{ background: `${color}18`, color }}>
                    {label}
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
