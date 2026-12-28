import { act, render, screen, waitFor } from '@testing-library/react-native';
import { Text } from 'react-native';

import '@/i18n';
import { initDatabase } from '@/db/database';

import { DatabaseGate } from '../database-gate';

jest.mock('@/db/database', () => ({ initDatabase: jest.fn() }));
jest.mock('expo-splash-screen', () => ({ hideAsync: jest.fn() }));

const init = jest.mocked(initDatabase);

type Json = { props: Record<string, unknown>; children: (Json | string)[] | null };
const flatten = (node: Json): Json[] => [
  node,
  ...(node.children ?? []).flatMap((child) => (typeof child === 'string' ? [] : flatten(child))),
];
const nodes = () => {
  const json = screen.toJSON() as unknown as Json | null;
  return json ? flatten(json) : [];
};

const gate = (
  <DatabaseGate>
    <Text>The app</Text>
  </DatabaseGate>
);

it('shows the app once the database is ready', async () => {
  init.mockResolvedValue();
  await render(gate);
  await waitFor(() => expect(screen.getByText('The app')).toBeTruthy());
});

it('says the data is safe when the database fails, and opens the app after a retry', async () => {
  const log = jest.spyOn(console, 'error').mockImplementation(() => {});
  init.mockRejectedValueOnce(new Error('disk I/O error')).mockResolvedValue();
  await render(gate);
  await waitFor(() => expect(JSON.stringify(nodes())).toContain('has not been deleted'));
  expect(screen.queryByText('The app')).toBeNull();
  expect(log).toHaveBeenCalled();

  const retry = nodes().find((n) => typeof n.props.onButtonPressed === 'function')!;
  await act(async () => (retry.props.onButtonPressed as () => void)());
  expect(screen.getByText('The app')).toBeTruthy();
  log.mockRestore();
});
