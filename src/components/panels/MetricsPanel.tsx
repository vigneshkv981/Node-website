import { motion } from 'framer-motion';
import { Cpu, MemoryStick, Zap, Send, Camera } from 'lucide-react';
import { useDashboardStore } from '../../store/dashboardStore';

interface MiniSparklineProps {
  data: number[];
  color: string;
  max?: number;
}

function MiniSparkline({ data, color, max = 100 }: MiniSparklineProps) {
  if (data.length < 2) return <div className="h-8" />;
  const w = 120, h = 32;
  const pts = data.slice(-20).map((v, i, arr) => {
    const x = (i / (arr.length - 1)) * w;
    const y = h - (v / max) * h;
    return `${x},${y}`;
  }).join(' ');
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ overflow: 'visible' }}>
      <defs>
        <linearGradient id={`grad-${color.replace('#','')}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.3" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <polyline points={pts} fill="none" stroke={color} strokeWidth="1.5" />
    </svg>
  );
}

function MetricBar({ value, max = 100, color }: { value: number; max?: number; color: string }) {
  const pct = Math.min(100, (value / max) * 100);
  return (
    <div className="h-1.5 rounded-full overflow-hidden" style={{ background: 'var(--bg-secondary)' }}>
      <motion.div
        className="h-full rounded-full"
        style={{ background: color }}
        animate={{ width: `${pct}%` }}
        transition={{ duration: 0.5 }}
      />
    </div>
  );
}

export default function MetricsPanel() {
  const { metrics, metricsHistory } = useDashboardStore();

  const items = [
    { label: 'CPU Usage', value: metrics.cpuUsage, suffix: '%', color: '#4f7cff', history: metricsHistory.cpu, max: 100, icon: Cpu },
    { label: 'Memory', value: metrics.memoryUsage, suffix: '%', color: '#8b5cf6', history: metricsHistory.mem, max: 100, icon: MemoryStick },
    { label: 'Exec Speed', value: metrics.executionSpeed, suffix: ' s/step', color: '#10b981', history: metricsHistory.speed, max: 5, icon: Zap },
    { label: 'Requests Sent', value: metrics.requestsSent, suffix: '', color: '#f59e0b', history: [], max: 200, icon: Send },
    { label: 'Screenshots', value: metrics.screenshotsCaptured, suffix: '', color: '#06b6d4', history: [], max: 50, icon: Camera },
  ];

  return (
    <div className="glass flex flex-col h-full" style={{ minHeight: 260 }}>
      <div className="flex items-center gap-2 px-4 py-3 border-b" style={{ borderColor: 'var(--border)' }}>
        <Cpu size={15} style={{ color: 'var(--accent-blue)' }} />
        <span className="font-semibold text-sm" style={{ color: 'var(--text-primary)' }}>Live Metrics</span>
      </div>
      <div className="flex-1 p-4 grid grid-cols-1 gap-4 overflow-y-auto">
        {items.map(item => {
          const Icon = item.icon;
          return (
            <div key={item.label} className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
                style={{ background: `${item.color}18` }}>
                <Icon size={14} style={{ color: item.color }} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>{item.label}</span>
                  <span className="text-sm font-bold font-mono" style={{ color: 'var(--text-primary)' }}>
                    {typeof item.value === 'number' ? item.value.toLocaleString() : item.value}{item.suffix}
                  </span>
                </div>
                {item.history.length > 0 ? (
                  <MiniSparkline data={item.history} color={item.color} max={item.max} />
                ) : (
                  <MetricBar value={item.value as number} max={item.max} color={item.color} />
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
