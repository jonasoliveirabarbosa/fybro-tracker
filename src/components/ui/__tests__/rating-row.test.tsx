import { act, render, screen } from '@testing-library/react-native';

import { RatingRow, Screen } from '..';

// Jest can't see what Android draws. This checks what we tell Expo UI to draw, one box per number.

type Modifier = { $type: string; [key: string]: unknown };
type Json = { props: { modifiers?: Modifier[] }; children: (Json | string)[] | null };

function findBoxes(node: Json | string | null): Modifier[][] {
  if (node == null || typeof node === 'string') return [];
  const modifiers = node.props.modifiers ?? [];
  const own = modifiers.some((m) => m.$type === 'selectable') ? [modifiers] : [];
  return [...own, ...(node.children ?? []).flatMap(findBoxes)];
}

const get = (box: Modifier[], type: string) => box.find((m) => m.$type === type)!;

async function renderRow(value: number | null) {
  const onChange = jest.fn();
  await render(
    <Screen>
      <RatingRow
        label="Pain"
        scale="0 = no pain, 10 = worst"
        value={value}
        onChange={onChange}
        describe={(v) => `Pain, ${v} of 10`}
      />
    </Screen>,
  );
  const boxes = findBoxes(screen.toJSON() as unknown as Json);
  const tap = (rating: number) =>
    act(async () => (get(boxes[rating], 'selectable').eventListener as () => void)());
  return { boxes, onChange, tap };
}

it('offers 0 to 10 as 48dp radio buttons that TalkBack can read', async () => {
  const { boxes } = await renderRow(null);
  expect(boxes).toHaveLength(11);
  boxes.forEach((box, rating) => {
    expect(get(box, 'semantics').contentDescription).toBe(`Pain, ${rating} of 10`);
    expect(get(box, 'selectable').role).toBe('radioButton');
    expect(get(box, 'defaultMinSize')).toMatchObject({ minWidth: 48, minHeight: 48 });
  });
});

it('selects nothing when unrated, and 0 when rated 0', async () => {
  const selected = (boxes: Modifier[][]) =>
    boxes.flatMap((box, rating) => (get(box, 'selectable').selected ? [rating] : []));
  expect(selected((await renderRow(null)).boxes)).toEqual([]);
  expect(selected((await renderRow(0)).boxes)).toEqual([0]);
});

it('changes the Rating on tap, and clears it when the chosen number is tapped again', async () => {
  const { tap, onChange } = await renderRow(3);
  await tap(7);
  expect(onChange).toHaveBeenLastCalledWith(7);
  await tap(3);
  expect(onChange).toHaveBeenLastCalledWith(null);
});
