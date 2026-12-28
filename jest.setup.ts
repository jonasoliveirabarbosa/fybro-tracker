// Android generates the Material palette, so tests get a fixed one with a few recognisable colors.
jest.mock('expo', () => {
  const expo = jest.requireActual('expo');
  const palette = {
    primary: '#1F6660FF',
    onPrimary: '#FFFFFFFF',
    onSurface: '#1F2624FF',
    onSurfaceVariant: '#53605CFF',
    outline: '#78857FFF',
    surfaceContainerHigh: '#ECEBE5FF',
  };
  return {
    ...expo,
    requireNativeModule: (name: string) =>
      name === 'ExpoUI'
        ? { ...expo.requireNativeModule(name), getMaterialColors: () => palette }
        : expo.requireNativeModule(name),
  };
});

jest.mock(
  'react-native-safe-area-context',
  () => jest.requireActual('react-native-safe-area-context/jest/mock').default,
);
