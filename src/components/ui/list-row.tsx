import { ListItem, Text } from '@expo/ui/jetpack-compose';
import { clickable } from '@expo/ui/jetpack-compose/modifiers';

type Props = { label: string; onPress: () => void };

/** A full-width row that opens something. */
export function ListRow({ label, onPress }: Props) {
  return (
    <ListItem modifiers={[clickable(onPress)]}>
      <ListItem.HeadlineContent>
        <Text style={{ typography: 'bodyLarge' }}>{label}</Text>
      </ListItem.HeadlineContent>
    </ListItem>
  );
}
