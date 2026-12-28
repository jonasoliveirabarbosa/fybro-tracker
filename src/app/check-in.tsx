import { Reminders } from 'fybro-reminders';
import { router } from 'expo-router';

import { Button, Screen, Text } from '@/components/ui';
import { localDayKey } from '@/test-build/day';

// Stand-in for the real Check-in screen: saving marks today done, which must stop today's Reminders.
export default function CheckInStandIn() {
  return (
    <Screen>
      <Text>
        The notification opened this screen. Saving a Check-in stops today&apos;s Reminders.
      </Text>
      <Button
        label="Save today's Check-in"
        onPress={() => {
          Reminders.markDone(localDayKey(new Date()));
          router.replace('/');
        }}
      />
    </Screen>
  );
}
