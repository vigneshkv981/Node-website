import { motion, animate } from 'framer-motion';
import { useEffect, useRef } from 'react';
import type { LucideIcon } from 'lucide-react';

interface StatCardProps {
  title: string;
  value: number | string;
  suffix?: string;
  icon: LucideIcon;
  color: string;
  bg: string;
  trend?: number;
}

function AnimatedNumber({ value }: { value: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const ctrl = animate(0, value, {
      duration: 1.2,
      ease: 'easeOut',
      onUpdate(v) { node.textContent = Math.round(v).toLocaleString(); }
    });
    return () => ctrl.stop();
  }, [value]);
  return <span ref={ref}>0</span>;
}

export default function StatCard({ title, value, suffix, icon: Icon, color, bg, trend }: StatCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -2, boxShadow: `0 8px 32px ${color}22` }}
      transition={{ duration: 0.35 }}
      className="glass p-4 flex flex-col gap-3 cursor-default"
      style={{ minWidth: 0 }}
    >
      <div className="flex items-start justify-between">
        <div
          className="w-10 h-10 rounded-xl flex items-center justify-center"
          style={{ background: bg }}
        >
          <Icon size={18} style={{ color }} />
        </div>
        {trend !== undefined && (
          <div
            className="text-xs px-2 py-0.5 rounded-full font-medium"
            style={{
              background: trend >= 0 ? 'rgba(16,185,129,0.12)' : 'rgba(239,68,68,0.12)',
              color: trend >= 0 ? 'var(--accent-green)' : 'var(--accent-red)',
            }}
          >
            {trend >= 0 ? '+' : ''}{trend}%
          </div>
        )}
      </div>
      <div>
        <div className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>
          {typeof value === 'number' ? <AnimatedNumber value={value} /> : value}
          {suffix && <span className="text-sm ml-1" style={{ color: 'var(--text-secondary)' }}>{suffix}</span>}
        </div>
        <div className="text-xs mt-1" style={{ color: 'var(--text-secondary)' }}>{title}</div>
      </div>
    </motion.div>
  );
}
