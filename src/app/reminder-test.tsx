import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import {
  AppState,
  Button,
  Linking,
  PermissionsAndroid,
  Platform,
  ScrollView,
  StyleSheet,
  Switch,
  Text as NativeText,
  TextInput,
  type TextProps,
  View,
} from 'react-native';

import { type ReminderLogEntry, type ReminderState, Reminders } from 'fybro-reminders';
import { useTheme } from '@/theme';

// Step 0 test build: drives the native Reminder module and shows its log, so lateness under Doze can be read on the phone.

function Text({ style, ...rest }: TextProps) {
  const { colors } = useTheme();
  return <NativeText style={[styles.text, { color: colors.onSurface }, style]} {...rest} />;
}

const time = (ms: number) =>
  new Date(ms).toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });

function describe(e: ReminderLogEntry): string {
  const parts = [time(e.t), e.event];
  if (e.day) parts.push(e.day);
  if (e.at != null) parts.push((e.event === 'fired' ? 'planned ' : 'for ') + time(e.at));
  if (e.detail) parts.push(e.detail);
  return parts.join(' · ');
}

export default function ReminderTest() {
  const { colors } = useTheme();
  const [state, setState] = useState<ReminderState>(() => Reminders.getState());
  const [hhmm, setHhmm] = useState(
    `${String(state.hour).padStart(2, '0')}:${String(state.minute).padStart(2, '0')}`,
  );
  const refresh = useCallback(() => setState(Reminders.getState()), []);

  useFocusEffect(
    useCallback(() => {
      refresh();
      const sub = AppState.addEventListener('change', (s) => s === 'active' && refresh());
      return () => sub.remove();
    }, [refresh]),
  );

  const requestPermission = async () => {
    if (Platform.OS === 'android' && Platform.Version >= 33) {
      await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS);
    }
    refresh();
  };

  const saveDaily = (enabled: boolean, whileIdle = state.whileIdle) => {
    const m = /^(\d{1,2}):(\d{2})$/.exec(hhmm.trim());
    if (!m || +m[1] > 23 || +m[2] > 59) return;
    Reminders.configure(enabled, +m[1], +m[2], whileIdle);
    refresh();
  };

  const lateFires = state.log.filter((e) => e.event === 'fired' && e.at != null);

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.h}>Status</Text>
      <Text>Notifications allowed: {state.notificationsEnabled ? 'yes' : 'NO'}</Text>
      <Text>Full-screen Reminder allowed: {state.canUseFullScreen ? 'yes' : 'NO'}</Text>
      <Text>
        Battery optimisation off for Fybro:{' '}
        {state.ignoringBatteryOptimizations ? 'yes' : 'no (normal)'}
      </Text>
      <Text>Daily Reminder: {state.enabled ? `on, ${hhmm}` : 'off'}</Text>
      <Text>
        Next alarm:{' '}
        {state.pendingAt != null ? `${time(state.pendingAt)} (${state.pendingDay})` : 'none'}
      </Text>
      <Text>
        Closed day: {state.closedDay ?? '–'} · Snoozed day: {state.snoozedDay ?? '–'}
      </Text>
      <Text>Pauses on {state.pauseDay} unless the app is opened</Text>
      {!state.notificationsEnabled && (
        <Button title="Allow notifications" onPress={requestPermission} />
      )}
      {!state.canUseFullScreen && (
        <Button title="Allow full-screen Reminder" onPress={Reminders.openFullScreenSettings} />
      )}

      <Text style={styles.h}>Daily Reminder</Text>
      <View style={styles.row}>
        <TextInput
          style={[styles.input, { color: colors.onSurface }]}
          placeholderTextColor={colors.onSurfaceVariant}
          value={hhmm}
          onChangeText={setHhmm}
          placeholder="20:00"
          keyboardType="numbers-and-punctuation"
        />
        <Button title={state.enabled ? 'Update' : 'Turn on'} onPress={() => saveDaily(true)} />
        {state.enabled && <Button title="Turn off" onPress={() => saveDaily(false)} />}
      </View>
      <View style={styles.row}>
        <Switch value={state.whileIdle} onValueChange={(v) => saveDaily(state.enabled, v)} />
        <Text style={styles.flex}>
          Allow while idle (setAndAllowWhileIdle). Off = plain inexact set().
        </Text>
      </View>

      <Text style={styles.h}>Quick test</Text>
      <Text>
        Starts today&apos;s cycle soon: repeats every 10 min for an hour. Try the buttons on the
        notification, also with the app swiped away.
      </Text>
      <View style={styles.row}>
        <Button
          title="Start in 1 min"
          onPress={() => {
            Reminders.startTest(60);
            refresh();
          }}
        />
        <Button
          title="Open battery settings"
          onPress={() =>
            Linking.sendIntent('android.settings.IGNORE_BATTERY_OPTIMIZATION_SETTINGS')
          }
        />
      </View>

      <Text style={styles.h}>Log ({lateFires.length} fired)</Text>
      <View style={styles.row}>
        <Button title="Refresh" onPress={refresh} />
        <Button
          title="Clear log"
          onPress={() => {
            Reminders.clearLog();
            refresh();
          }}
        />
      </View>
      {[...state.log].reverse().map((e, i) => (
        <Text key={i} style={[styles.log, e.event === 'fired' && styles.fired]}>
          {describe(e)}
        </Text>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, gap: 8 },
  text: { fontSize: 16, lineHeight: 24 },
  h: { fontSize: 18, fontWeight: '600', marginTop: 16 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' },
  input: {
    borderWidth: 1,
    borderColor: '#888',
    borderRadius: 6,
    paddingHorizontal: 8,
    minWidth: 80,
    minHeight: 48,
  },
  flex: { flex: 1 },
  log: { fontFamily: 'monospace', fontSize: 12, lineHeight: 18 },
  fired: { fontWeight: '700' },
});
