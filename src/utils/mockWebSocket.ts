import { useDashboardStore } from '../store/dashboardStore';
import type { ExecutionStatus, LogLevel } from '../types';

const TAMS_STEPS = [
  'Launching Chrome Browser',
  'Navigating to GRC Portal',
  'Entering Login Credentials',
  'Clicking Login Button',
  'Waiting for Dashboard to Load',
  'Opening TAMS Module',
  'Navigating to General Settings',
  'Configuring Attendance Settings',
  'Saving Attendance Configuration',
  'Navigating to Working Hours',
  'Setting Working Hours Schedule',
  'Applying Permission Settings',
  'Configuring Overtime Limits',
  'Opening Transactions Menu',
  'Uploading Attendance Data',
  'Processing Upload File',
  'Verifying Upload Status',
  'Capturing Screenshots',
  'Running Assertions',
  'Generating Test Report',
];

const TAMS_URLS = [
  'https://grc.example.com/login',
  'https://grc.example.com/dashboard',
  'https://grc.example.com/tams/general-settings',
  'https://grc.example.com/tams/attendance',
  'https://grc.example.com/tams/working-hours',
  'https://grc.example.com/tams/transactions/upload',
  'https://grc.example.com/tams/reports',
];

const LOG_MESSAGES: { level: LogLevel; message: string }[] = [
  { level: 'INFO', message: 'Opening Chrome Browser with options: --headless=new --no-sandbox' },
  { level: 'INFO', message: 'ChromeDriver initialized successfully v148.0' },
  { level: 'INFO', message: 'Navigating to GRC Portal: https://grc.example.com/login' },
  { level: 'INFO', message: 'Waiting for element: #username (timeout=10s)' },
  { level: 'SUCCESS', message: 'Login page loaded successfully in 1.2s' },
  { level: 'INFO', message: 'Entering username: admin@grc.example.com' },
  { level: 'INFO', message: 'Entering password: ****' },
  { level: 'INFO', message: 'Clicking Login button' },
  { level: 'SUCCESS', message: 'Login successful — redirected to dashboard' },
  { level: 'INFO', message: 'Clicking TAMS module in navigation' },
  { level: 'INFO', message: 'Loading General Settings page' },
  { level: 'WARNING', message: 'Slow page load detected — retry attempt 1/3' },
  { level: 'INFO', message: 'Configuring attendance settings: shift=morning, grace=15min' },
  { level: 'SUCCESS', message: 'Attendance settings saved successfully' },
  { level: 'INFO', message: 'Navigating to Working Hours configuration' },
  { level: 'INFO', message: 'Setting weekly schedule: Mon-Fri 09:00-18:00' },
  { level: 'SUCCESS', message: 'Working hours configuration applied' },
  { level: 'INFO', message: 'Opening file upload dialog' },
  { level: 'INFO', message: 'Uploading CAPTURE_ATTENDANCE_template.xlsx' },
  { level: 'SUCCESS', message: 'File upload completed — 247 records processed' },
  { level: 'INFO', message: 'Running post-upload assertions' },
  { level: 'SUCCESS', message: 'All assertions passed (12/12)' },
  { level: 'INFO', message: 'Taking final screenshot for report' },
  { level: 'ERROR', message: 'StaleElementReferenceException on retry — re-locating element' },
  { level: 'WARNING', message: 'Popup detected: "Session timeout warning" — auto-dismissing' },
  { level: 'INFO', message: 'Generating HTML test report' },
  { level: 'SUCCESS', message: 'Test execution completed in 2m 14s' },
];

function randomBetween(a: number, b: number) {
  return Math.floor(Math.random() * (b - a + 1)) + a;
}

function generateScreenshot(): string {
  // SVG-based fake screenshot
  const colors = ['#1a237e', '#0d47a1', '#1565c0', '#1976d2'];
  const c = colors[randomBetween(0, colors.length - 1)];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="900" height="500" viewBox="0 0 900 500">
    <rect width="900" height="500" fill="${c}"/>
    <rect x="0" y="0" width="900" height="48" fill="rgba(0,0,0,0.4)"/>
    <rect x="12" y="14" width="200" height="20" rx="4" fill="rgba(255,255,255,0.2)"/>
    <rect x="220" y="14" width="400" height="20" rx="4" fill="rgba(255,255,255,0.15)"/>
    <rect x="0" y="48" width="220" height="452" fill="rgba(0,0,0,0.3)"/>
    <rect x="20" y="70" width="180" height="36" rx="6" fill="rgba(255,255,255,0.15)"/>
    <rect x="20" y="120" width="180" height="36" rx="6" fill="rgba(255,255,255,0.1)"/>
    <rect x="20" y="170" width="180" height="36" rx="6" fill="rgba(255,255,255,0.1)"/>
    <rect x="20" y="220" width="180" height="36" rx="6" fill="rgba(255,255,255,0.1)"/>
    <rect x="240" y="68" width="640" height="120" rx="8" fill="rgba(255,255,255,0.08)"/>
    <rect x="260" y="85" width="200" height="14" rx="4" fill="rgba(255,255,255,0.3)"/>
    <rect x="260" y="110" width="320" height="10" rx="4" fill="rgba(255,255,255,0.2)"/>
    <rect x="260" y="130" width="280" height="10" rx="4" fill="rgba(255,255,255,0.15)"/>
    <rect x="240" y="205" width="300" height="200" rx="8" fill="rgba(255,255,255,0.08)"/>
    <rect x="555" y="205" width="325" height="200" rx="8" fill="rgba(255,255,255,0.08)"/>
    <rect x="255" y="225" width="150" height="12" rx="4" fill="rgba(255,255,255,0.25)"/>
    <rect x="255" y="250" width="270" height="8" rx="4" fill="rgba(79,124,255,0.6)"/>
    <text x="450" y="430" font-family="Arial" font-size="13" fill="rgba(255,255,255,0.5)" text-anchor="middle">GRC TAMS Dashboard — Live Execution</text>
  </svg>`;
  return `data:image/svg+xml;base64,${btoa(svg)}`;
}

let mockInterval: ReturnType<typeof setInterval> | null = null;
let logInterval: ReturnType<typeof setInterval> | null = null;
let metricsInterval: ReturnType<typeof setInterval> | null = null;
let stepIndex = 0;
let logIndex = 0;
let executionId = '';

export function startMockWebSocket() {
  const store = useDashboardStore.getState();
  store.setWsConnected(true);

  // Seed initial history
  const historyEntries = [
    { id: 'exec-001', name: 'test_attendance_settings', browser: 'Chrome', status: 'completed' as ExecutionStatus, startTime: '2026-06-09T10:00:00', endTime: '2026-06-09T10:02:14', duration: 134, steps: 20, passedSteps: 20 },
    { id: 'exec-002', name: 'test_working_hours_settings', browser: 'Chrome', status: 'completed' as ExecutionStatus, startTime: '2026-06-09T09:30:00', endTime: '2026-06-09T09:32:45', duration: 165, steps: 18, passedSteps: 18 },
    { id: 'exec-003', name: 'test_upload_centre_new', browser: 'Chrome', status: 'failed' as ExecutionStatus, startTime: '2026-06-09T09:00:00', endTime: '2026-06-09T09:01:22', duration: 82, steps: 15, passedSteps: 11 },
    { id: 'exec-004', name: 'test_manpower_settings', browser: 'Chrome', status: 'completed' as ExecutionStatus, startTime: '2026-06-08T16:00:00', endTime: '2026-06-08T16:03:10', duration: 190, steps: 22, passedSteps: 22 },
    { id: 'exec-005', name: 'test_permission_settings', browser: 'Chrome', status: 'completed' as ExecutionStatus, startTime: '2026-06-08T15:00:00', endTime: '2026-06-08T15:02:55', duration: 175, steps: 16, passedSteps: 16 },
  ];
  historyEntries.forEach(r => store.addHistoryRecord(r));

  // Seed sample logs
  LOG_MESSAGES.slice(0, 8).forEach((l, i) => {
    store.addLog({
      type: 'log',
      level: l.level,
      message: l.message,
      timestamp: new Date(Date.now() - (8 - i) * 15000).toISOString()
    });
  });

  // Simulate execution starting after 2s
  setTimeout(() => startExecution(), 2000);
}

function startExecution() {
  const store = useDashboardStore.getState();
  executionId = `exec-${Date.now()}`;
  stepIndex = 0;
  logIndex = 8;
  store.setStatus('running');
  store.updateStats({ runningExecutions: 1 });
  store.addNotification({ title: 'Execution Started', message: 'test_attendance_settings is now running', type: 'info' });
  store.addLog({ type: 'log', level: 'INFO', message: '─── New Execution Started: test_attendance_settings ───', timestamp: new Date().toISOString() });

  // Step + screenshot updates
  mockInterval = setInterval(() => {
    const s = useDashboardStore.getState();
    if (stepIndex >= TAMS_STEPS.length) {
      completeExecution();
      return;
    }
    const progress = Math.round((stepIndex / TAMS_STEPS.length) * 100);
    const urlIdx = Math.min(Math.floor(stepIndex / 3), TAMS_URLS.length - 1);

    s.setCurrentStep(TAMS_STEPS[stepIndex]);
    s.setProgress(progress);
    s.setCurrentUrl(TAMS_URLS[urlIdx]);
    s.setPageTitle(`GRC TAMS — ${TAMS_STEPS[stepIndex]}`);
    s.setScreenshot(generateScreenshot());

    s.addTimelineStep({
      id: `step-${stepIndex}`,
      name: TAMS_STEPS[stepIndex],
      startTime: new Date().toISOString(),
      endTime: null,
      duration: null,
      status: 'running',
    });
    if (stepIndex > 0) {
      const dur = randomBetween(800, 4500);
      s.updateTimelineStep(`step-${stepIndex - 1}`, {
        endTime: new Date().toISOString(),
        duration: dur,
        status: Math.random() > 0.07 ? 'completed' : 'failed',
      });
    }
    stepIndex++;
  }, 2200);

  // Log stream
  logInterval = setInterval(() => {
    const s = useDashboardStore.getState();
    if (logIndex < LOG_MESSAGES.length) {
      const { level, message } = LOG_MESSAGES[logIndex % LOG_MESSAGES.length];
      s.addLog({ type: 'log', level, message, timestamp: new Date().toISOString() });
      logIndex++;
    }
  }, 1800);

  // Metrics simulation
  let cpuBase = 35, memBase = 48;
  metricsInterval = setInterval(() => {
    const s = useDashboardStore.getState();
    cpuBase = Math.max(20, Math.min(90, cpuBase + (Math.random() - 0.48) * 8));
    memBase = Math.max(30, Math.min(80, memBase + (Math.random() - 0.45) * 4));
    s.setMetrics({
      cpuUsage: Math.round(cpuBase),
      memoryUsage: Math.round(memBase),
      executionSpeed: parseFloat((Math.random() * 2 + 0.5).toFixed(1)),
      requestsSent: s.metrics.requestsSent + randomBetween(0, 3),
      screenshotsCaptured: s.metrics.screenshotsCaptured + (Math.random() > 0.7 ? 1 : 0),
    });
  }, 1000);
}

function completeExecution() {
  if (mockInterval) clearInterval(mockInterval);
  if (logInterval) clearInterval(logInterval);
  if (metricsInterval) clearInterval(metricsInterval);

  const store = useDashboardStore.getState();
  const passed = Math.random() > 0.15;
  store.setStatus(passed ? 'completed' : 'failed');
  store.setProgress(100);
  store.updateStats({
    runningExecutions: 0,
    totalExecutions: store.stats.totalExecutions + 1,
    ...(passed
      ? { passedExecutions: store.stats.passedExecutions + 1 }
      : { failedExecutions: store.stats.failedExecutions + 1 })
  });

  store.addLog({
    type: 'log',
    level: passed ? 'SUCCESS' : 'ERROR',
    message: passed ? '✓ All tests passed — execution completed successfully' : '✗ Execution failed — check timeline for details',
    timestamp: new Date().toISOString()
  });
  store.addNotification({
    title: passed ? 'Execution Completed' : 'Execution Failed',
    message: passed ? 'All 20 steps passed successfully' : 'Execution failed at step 14',
    type: passed ? 'success' : 'error'
  });
  store.addHistoryRecord({
    id: executionId,
    name: 'test_attendance_settings',
    browser: 'Chrome',
    status: passed ? 'completed' : 'failed',
    startTime: new Date(Date.now() - 44000).toISOString(),
    endTime: new Date().toISOString(),
    duration: 44,
    steps: 20,
    passedSteps: passed ? 20 : 14
  });

  // Restart after pause
  setTimeout(() => {
    store.setStatus('idle');
    store.setProgress(0);
    store.setCurrentStep('Waiting for next execution...');
    store.setCurrentUrl('');
    store.setPageTitle('');
    setTimeout(() => startExecution(), 4000);
  }, 5000);
}

export function stopMockWebSocket() {
  if (mockInterval) clearInterval(mockInterval);
  if (logInterval) clearInterval(logInterval);
  if (metricsInterval) clearInterval(metricsInterval);
}
