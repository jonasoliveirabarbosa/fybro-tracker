import { router } from 'expo-router';

import { ListRow, Screen } from '@/components/ui';

// The real Settings come in step 6. These test screens are not translated.
export default function SettingsScreen() {
  return (
    <Screen>
      <ListRow label="Reminder test" onPress={() => router.push('/reminder-test')} />
      <ListRow label="Rating test" onPress={() => router.push('/rating-test')} />
    </Screen>
  );
}
