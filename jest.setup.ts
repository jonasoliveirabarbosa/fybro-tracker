// Android generates the Material palette, so tests get a fixed one with a few recognisable colors.
Object.assign(globalThis.expo.modules.ExpoUI, {
  getMaterialColors: () => ({
    primary: '#1F6660FF',
    onPrimary: '#FFFFFFFF',
    onSurface: '#1F2624FF',
    onSurfaceVariant: '#53605CFF',
    outline: '#78857FFF',
    surfaceContainerHigh: '#ECEBE5FF',
  }),
});

jest.mock(
  'react-native-safe-area-context',
  () => jest.requireActual('react-native-safe-area-context/jest/mock').default,
);
