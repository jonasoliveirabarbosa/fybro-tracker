import {
  Box,
  Column,
  FlowRow,
  Text as ComposeText,
  useMaterialColors,
} from '@expo/ui/jetpack-compose';
import {
  background,
  border,
  clip,
  defaultMinSize,
  selectable,
  selectableGroup,
  semantics,
  Shapes,
} from '@expo/ui/jetpack-compose/modifiers';

import { Text } from './text';

const RATINGS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

type Props = {
  label: string;
  /** What 0 and 10 mean. */
  scale: string;
  /** null when unrated, which is not the same as 0. */
  value: number | null;
  onChange: (value: number | null) => void;
  /** What TalkBack says for one number, such as "Pain, 3 of 10". */
  describe: (value: number) => string;
};

/** Rates one Symptom from 0 to 10. Tapping the chosen number again clears the Rating. */
export function RatingRow({ label, scale, value, onChange, describe }: Props) {
  const colors = useMaterialColors();
  return (
    <Column verticalArrangement={{ spacedBy: 8 }}>
      <Column>
        <Text variant="heading">{label}</Text>
        <Text variant="hint">{scale}</Text>
      </Column>
      {/* Six 48dp numbers and their gaps are 328dp: the content width of a 360dp phone. */}
      <FlowRow
        horizontalArrangement={{ spacedBy: 8 }}
        verticalArrangement={{ spacedBy: 8 }}
        modifiers={[selectableGroup()]}
      >
        {RATINGS.map((rating) => {
          const selected = rating === value;
          return (
            <Box
              key={rating}
              contentAlignment="center"
              modifiers={[
                clip(Shapes.RoundedCorner(12)),
                background(selected ? colors.primary : colors.surfaceContainerHigh),
                ...(selected ? [] : [border(1, colors.outline)]),
                selectable(selected, () => onChange(selected ? null : rating), 'radioButton'),
                semantics({ contentDescription: describe(rating) }),
                defaultMinSize({ minWidth: 48, minHeight: 48 }),
              ]}
            >
              <ComposeText
                color={selected ? colors.onPrimary : colors.onSurface}
                style={{ typography: 'titleMedium', fontWeight: selected ? 'bold' : 'normal' }}
              >
                {String(rating)}
              </ComposeText>
            </Box>
          );
        })}
      </FlowRow>
    </Column>
  );
}
