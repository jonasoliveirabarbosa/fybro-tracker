import { render, screen } from '@testing-library/react-native';
import { SafeAreaInsetsContext } from 'react-native-safe-area-context';

import { Screen, Text } from '..';

it.each([0, 48])('ends clear of a %pdp system navigation bar', async (bottom) => {
  await render(
    <SafeAreaInsetsContext.Provider value={{ top: 0, left: 0, right: 0, bottom }}>
      <Screen>
        <Text>Hello</Text>
      </Screen>
    </SafeAreaInsetsContext.Provider>,
  );
  expect(JSON.stringify(screen.toJSON())).toContain(`"bottom":${32 + bottom}`);
});
