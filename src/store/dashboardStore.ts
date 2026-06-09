import { create } from 'zustand';
import type {
  ExecutionStatus, LogMessage, TimelineStep,
  LiveMetrics, ExecutionRecord, Notification, DashboardStats
} from '../types';

interface DashboardState {
  // Connection
  wsConnected: boolean;
  // Current execution
  status: ExecutionStatus;
  currentStep: string;
  progress: number;
  currentUrl: string;
  pageTitle: string;
  screenshot: string | null;
  elapsedSeconds: number;
  // Logs
  logs: LogMessage[];
  logFilter: string;
  logSearch: string;
  // Timeline
  timeline: TimelineStep[];
  // Metrics
  metrics: LiveMetrics;
  metricsHistory: { cpu: number[]; mem: number[]; speed: number[] };
  // Stats
  stats: DashboardStats;
  // History
  history: ExecutionRecord[];
  // Screenshots gallery
  screenshots: string[];
  // Notifications
  notifications: Notification[];
  // Theme
  theme: 'dark' | 'light';
  // UI
  activeDrawer: string | null;
  globalSearch: string;
  // Actions
  setWsConnected: (v: boolean) => void;
  setStatus: (s: ExecutionStatus) => void;
  setProgress: (p: number) => void;
  setCurrentStep: (s: string) => void;
  setCurrentUrl: (u: string) => void;
  setPageTitle: (t: string) => void;
  setScreenshot: (s: string) => void;
  addLog: (log: Omit<LogMessage, 'id'>) => void;
  clearLogs: () => void;
  setLogFilter: (f: string) => void;
  setLogSearch: (s: string) => void;
  addTimelineStep: (step: TimelineStep) => void;
  updateTimelineStep: (id: string, update: Partial<TimelineStep>) => void;
  setMetrics: (m: LiveMetrics) => void;
  updateStats: (s: Partial<DashboardStats>) => void;
  addHistoryRecord: (r: ExecutionRecord) => void;
  addNotification: (n: Omit<Notification, 'id' | 'timestamp' | 'read'>) => void;
  markNotificationRead: (id: string) => void;
  clearNotifications: () => void;
  toggleTheme: () => void;
  setActiveDrawer: (d: string | null) => void;
  setGlobalSearch: (s: string) => void;
  tickElapsed: () => void;
  resetElapsed: () => void;
}

export const useDashboardStore = create<DashboardState>((set) => ({
  wsConnected: false,
  status: 'idle',
  currentStep: 'Waiting for execution...',
  progress: 0,
  currentUrl: '',
  pageTitle: '',
  screenshot: null,
  elapsedSeconds: 0,
  logs: [],
  logFilter: 'ALL',
  logSearch: '',
  timeline: [],
  metrics: { cpuUsage: 0, memoryUsage: 0, executionSpeed: 0, requestsSent: 0, screenshotsCaptured: 0 },
  metricsHistory: { cpu: [], mem: [], speed: [] },
  stats: { totalExecutions: 47, runningExecutions: 0, failedExecutions: 5, passedExecutions: 42, avgRuntime: 124, browserType: 'Chrome' },
  history: [],
  screenshots: [],
  notifications: [],
  theme: 'dark',
  activeDrawer: null,
  globalSearch: '',

  setWsConnected: (v) => set({ wsConnected: v }),
  setStatus: (s) => set({ status: s }),
  setProgress: (p) => set({ progress: p }),
  setCurrentStep: (s) => set({ currentStep: s }),
  setCurrentUrl: (u) => set({ currentUrl: u }),
  setPageTitle: (t) => set({ pageTitle: t }),
  setScreenshot: (s) => {
    set((state) => ({
      screenshot: s,
      screenshots: s ? [s, ...state.screenshots].slice(0, 20) : state.screenshots
    }));
  },
  addLog: (log) => {
    const id = `log-${Date.now()}-${Math.random()}`;
    set((state) => ({ logs: [...state.logs, { ...log, id }].slice(-1000) }));
  },
  clearLogs: () => set({ logs: [] }),
  setLogFilter: (f) => set({ logFilter: f }),
  setLogSearch: (s) => set({ logSearch: s }),
  addTimelineStep: (step) => set((state) => ({ timeline: [...state.timeline, step] })),
  updateTimelineStep: (id, update) => set((state) => ({
    timeline: state.timeline.map(s => s.id === id ? { ...s, ...update } : s)
  })),
  setMetrics: (m) => set((state) => ({
    metrics: m,
    metricsHistory: {
      cpu: [...state.metricsHistory.cpu, m.cpuUsage].slice(-30),
      mem: [...state.metricsHistory.mem, m.memoryUsage].slice(-30),
      speed: [...state.metricsHistory.speed, m.executionSpeed].slice(-30),
    }
  })),
  updateStats: (s) => set((state) => ({ stats: { ...state.stats, ...s } })),
  addHistoryRecord: (r) => set((state) => ({ history: [r, ...state.history].slice(0, 50) })),
  addNotification: (n) => set((state) => ({
    notifications: [
      { ...n, id: `notif-${Date.now()}`, timestamp: new Date().toISOString(), read: false },
      ...state.notifications
    ].slice(0, 50)
  })),
  markNotificationRead: (id) => set((state) => ({
    notifications: state.notifications.map(n => n.id === id ? { ...n, read: true } : n)
  })),
  clearNotifications: () => set({ notifications: [] }),
  toggleTheme: () => set((state) => ({ theme: state.theme === 'dark' ? 'light' : 'dark' })),
  setActiveDrawer: (d) => set({ activeDrawer: d }),
  setGlobalSearch: (s) => set({ globalSearch: s }),
  tickElapsed: () => set((state) => ({ elapsedSeconds: state.elapsedSeconds + 1 })),
  resetElapsed: () => set({ elapsedSeconds: 0 }),
}));
