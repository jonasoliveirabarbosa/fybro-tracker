import { requireNativeModule } from 'expo';

export type ReminderLogEntry = {
  /** When the event happened (ms since epoch). */
  t: number;
  event: 'configure' | 'test' | 'armed' | 'fired' | 'snooze' | 'closed' | 'paused' | 'blocked';
  day?: string;
  detail?: string;
  /** For `armed` and `snooze`: when the alarm should go off. For `fired`: when it was planned. */
  at?: number;
};

export type ReminderState = {
  enabled: boolean;
  hour: number;
  minute: number;
  /** true: AlarmManager.setAndAllowWhileIdle, false: AlarmManager.set. Both are inexact. */
  whileIdle: boolean;
  pendingDay: string | null;
  pendingAt: number | null;
  closedDay: string | null;
  snoozedDay: string | null;
  /** First day (YYYY-MM-DD) without Reminders if the app is not opened again. */
  pauseDay: string;
  notificationsEnabled: boolean;
  /** Whether Android lets the Reminder turn the screen on and show over the lock screen. */
  canUseFullScreen: boolean;
  ignoringBatteryOptimizations: boolean;
  log: ReminderLogEntry[];
};

export type ReminderTexts = Partial<
  Record<'title' | 'body' | 'checkIn' | 'snooze' | 'notToday' | 'channel', string>
>;

type NativeModule = {
  configure(enabled: boolean, hour: number, minute: number, whileIdle: boolean): void;
  setTexts(texts: ReminderTexts): void;
  markDone(day: string): void;
  startTest(delaySeconds: number): void;
  reschedule(): void;
  getState(): Omit<ReminderState, 'log'> & { log: string };
  openFullScreenSettings(): void;
  clearLog(): void;
};

const native = requireNativeModule<NativeModule>('FybroReminders');

export const Reminders = {
  configure: native.configure,
  setTexts: native.setTexts,
  /** Call when a Check-in is saved. `day` is its date, YYYY-MM-DD. */
  markDone: native.markDone,
  startTest: native.startTest,
  reschedule: native.reschedule,
  openFullScreenSettings: native.openFullScreenSettings,
  clearLog: native.clearLog,
  getState(): ReminderState {
    const s = native.getState();
    return { ...s, log: JSON.parse(s.log) as ReminderLogEntry[] };
  },
};
