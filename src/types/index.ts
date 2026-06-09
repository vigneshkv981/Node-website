export type ExecutionStatus = 'idle' | 'running' | 'waiting' | 'failed' | 'completed';
export type LogLevel = 'INFO' | 'WARNING' | 'ERROR' | 'SUCCESS' | 'DEBUG';

export interface ExecutionUpdate {
  type: 'execution_update';
  status: ExecutionStatus;
  step: string;
  progress: number;
  url: string;
  title: string;
  screenshot?: string;
  executionId?: string;
}

export interface LogMessage {
  id: string;
  type: 'log';
  level: LogLevel;
  message: string;
  timestamp: string;
}

export interface TimelineStep {
  id: string;
  name: string;
  startTime: string;
  endTime: string | null;
  duration: number | null;
  status: ExecutionStatus;
}

export interface LiveMetrics {
  cpuUsage: number;
  memoryUsage: number;
  executionSpeed: number;
  requestsSent: number;
  screenshotsCaptured: number;
}

export interface ExecutionRecord {
  id: string;
  name: string;
  browser: string;
  status: ExecutionStatus;
  startTime: string;
  endTime?: string;
  duration?: number;
  steps: number;
  passedSteps: number;
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  timestamp: string;
  read: boolean;
}

export interface DashboardStats {
  totalExecutions: number;
  runningExecutions: number;
  failedExecutions: number;
  passedExecutions: number;
  avgRuntime: number;
  browserType: string;
}
