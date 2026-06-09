import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Terminal, Download, Trash2, Search, ChevronDown } from 'lucide-react';
import { useDashboardStore } from '../../store/dashboardStore';
import type { LogLevel } from '../../types';

const LEVEL_STYLES: Record<LogLevel, { color: string; bg: string; label: string }> = {
  INFO:    { color: '#60a5fa', bg: 'rgba(96,165,250,0.1)',  label: 'INFO' },
  WARNING: { color: '#f59e0b', bg: 'rgba(245,158,11,0.1)', label: 'WARN' },
  ERROR:   { color: '#ef4444', bg: 'rgba(239,68,68,0.1)',  label: 'ERR' },
  SUCCESS: { color: '#10b981', bg: 'rgba(16,185,129,0.1)', label: 'OK' },
  DEBUG:   { color: '#8b5cf6', bg: 'rgba(139,92,246,0.1)', label: 'DBG' },
};

const FILTERS: { label: string; value: string }[] = [
  { label: 'All', value: 'ALL' },
  { label: 'Info', value: 'INFO' },
  { label: 'Warning', value: 'WARNING' },
  { label: 'Error', value: 'ERROR' },
  { label: 'Success', value: 'SUCCESS' },
];

export default function LogsPanel() {
  const { logs, logFilter, logSearch, setLogFilter, setLogSearch, clearLogs } = useDashboardStore();
  const [autoScroll, setAutoScroll] = useState(true);
  const bottomRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const filtered = logs.filter(l => {
    const matchLevel = logFilter === 'ALL' || l.level === logFilter;
    const matchSearch = !logSearch || l.message.toLowerCase().includes(logSearch.toLowerCase());
    return matchLevel && matchSearch;
  });

  useEffect(() => {
    if (autoScroll && bottomRef.current) {
      bottomRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [filtered.length, autoScroll]);

  const handleScroll = () => {
    const el = containerRef.current;
    if (!el) return;
    const atBottom = el.scrollTop + el.clientHeight >= el.scrollHeight - 40;
    setAutoScroll(atBottom);
  };

  const downloadLogs = () => {
    const content = filtered.map(l => `[${l.timestamp}] [${l.level}] ${l.message}`).join('\n');
    const blob = new Blob([content], { type: 'text/plain' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob);
    a.download = `grc_logs_${Date.now()}.log`; a.click();
  };

  const formatTime = (ts: string) => {
    try { return new Date(ts).toLocaleTimeString('en-US', { hour12: false }); }
    catch { return ts; }
  };

  return (
    <div className="glass flex flex-col h-full" style={{ minHeight: 400 }}>
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b" style={{ borderColor: 'var(--border)' }}>
        <div className="flex items-center gap-2">
          <Terminal size={15} style={{ color: 'var(--accent-purple)' }} />
          <span className="font-semibold text-sm" style={{ color: 'var(--text-primary)' }}>Execution Logs</span>
          <span className="text-xs px-2 py-0.5 rounded-full" style={{ background: 'var(--bg-secondary)', color: 'var(--text-secondary)' }}>
            {filtered.length}
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <button onClick={downloadLogs} title="Download logs"
            className="p-1.5 rounded-lg hover:opacity-80 transition-opacity"
            style={{ color: 'var(--text-secondary)', background: 'var(--bg-card)' }}>
            <Download size={13} />
          </button>
          <button onClick={clearLogs} title="Clear logs"
            className="p-1.5 rounded-lg hover:opacity-80 transition-opacity"
            style={{ color: 'var(--accent-red)', background: 'rgba(239,68,68,0.1)' }}>
            <Trash2 size={13} />
          </button>
        </div>
      </div>

      {/* Search + Filter */}
      <div className="px-3 py-2 border-b space-y-2" style={{ borderColor: 'var(--border)' }}>
        <div className="relative">
          <Search size={12} className="absolute left-2.5 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-muted)' }} />
          <input
            type="text"
            placeholder="Search logs..."
            value={logSearch}
            onChange={e => setLogSearch(e.target.value)}
            className="w-full pl-7 pr-3 py-1.5 rounded text-xs outline-none"
            style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border)', color: 'var(--text-primary)' }}
          />
        </div>
        <div className="flex gap-1">
          {FILTERS.map(f => (
            <button
              key={f.value}
              onClick={() => setLogFilter(f.value)}
              className="px-2 py-1 rounded text-xs font-medium transition-all"
              style={{
                background: logFilter === f.value ? 'var(--accent-blue)' : 'var(--bg-secondary)',
                color: logFilter === f.value ? 'white' : 'var(--text-secondary)',
              }}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Log entries */}
      <div
        ref={containerRef}
        onScroll={handleScroll}
        className="flex-1 overflow-y-auto p-2 space-y-1 font-mono"
        style={{ fontSize: '11px', minHeight: 0 }}
      >
        <AnimatePresence initial={false}>
          {filtered.map(log => {
            const style = LEVEL_STYLES[log.level] || LEVEL_STYLES.INFO;
            return (
              <motion.div
                key={log.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.2 }}
                className="flex items-start gap-2 px-2 py-1 rounded"
                style={{ background: 'transparent' }}
              >
                <span className="shrink-0 mt-0.5" style={{ color: 'var(--text-muted)' }}>
                  {formatTime(log.timestamp)}
                </span>
                <span
                  className="shrink-0 px-1.5 py-0.5 rounded text-[10px] font-bold"
                  style={{ background: style.bg, color: style.color, minWidth: 36, textAlign: 'center' }}
                >
                  {style.label}
                </span>
                <span style={{ color: style.color, lineHeight: 1.5, wordBreak: 'break-word' }}>
                  {log.message}
                </span>
              </motion.div>
            );
          })}
        </AnimatePresence>
        <div ref={bottomRef} />
      </div>

      {/* Auto-scroll indicator */}
      {!autoScroll && (
        <button
          onClick={() => { setAutoScroll(true); bottomRef.current?.scrollIntoView({ behavior: 'smooth' }); }}
          className="flex items-center justify-center gap-1 py-1.5 text-xs transition-colors"
          style={{ background: 'rgba(79,124,255,0.15)', color: 'var(--accent-blue)' }}
        >
          <ChevronDown size={12} /> Scroll to latest
        </button>
      )}
    </div>
  );
}
