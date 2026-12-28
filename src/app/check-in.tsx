import { router } from 'expo-router';
import { Button, StyleSheet, View } from 'react-native';

import { Reminders } from 'fybro-reminders';
import { ThemedText as Text } from '@/components/themed-text';
import { localDayKey } from '@/test-build/day';

// Stand-in for the real Check-in screen: saving marks today done, which must stop today's Reminders.
export default function CheckInStandIn() {
  return (
    <View style={styles.container}>
      <Text style={styles.text}>
        The notification opened this screen. Saving a Check-in stops today&apos;s Reminders.
      </Text>
      <Button
        title="Save today's Check-in"
        onPress={() => {
          Reminders.markDone(localDayKey(new Date()));
          router.replace('/');
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24, gap: 24, justifyContent: 'center' },
  text: { fontSize: 18 },
});
