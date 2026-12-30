import { Color } from 'expo-router';
import { Platform, useColorScheme } from 'react-native';

export const colors = {
  label: Platform.select({
    ios: Color.ios.label,
    android: Color.android.dynamic.onSurface,
    default: '#000000',
  })!,
  secondaryLabel: Platform.select({
    ios: Color.ios.secondaryLabel,
    android: Color.android.dynamic.onSurfaceVariant,
    default: '#3c3c43',
  })!,
  tertiaryLabel: Platform.select({
    ios: Color.ios.tertiaryLabel,
    android: Color.android.dynamic.onSurfaceVariant,
    default: '#8e8e93',
  })!,
  systemBackground: Platform.select({
    ios: Color.ios.systemBackground,
    android: Color.android.dynamic.surface,
    default: '#ffffff',
  })!,
  secondarySystemBackground: Platform.select({
    ios: Color.ios.secondarySystemBackground,
    android: Color.android.dynamic.surfaceVariant,
    default: '#f2f2f7',
  })!,
  systemGroupedBackground: Platform.select({
    ios: Color.ios.systemGroupedBackground,
    android: Color.android.dynamic.surfaceContainerLow,
    default: '#f2f2f7',
  })!,
  secondarySystemGroupedBackground: Platform.select({
    ios: Color.ios.secondarySystemGroupedBackground,
    android: Color.android.dynamic.surface,
    default: '#ffffff',
  })!,
  separator: Platform.select({
    ios: Color.ios.separator,
    android: Color.android.dynamic.outlineVariant,
    default: '#c6c6c8',
  })!,
  systemBlue: Platform.select({
    ios: Color.ios.systemBlue,
    android: Color.android.dynamic.primary,
    default: '#007aff',
  })!,
  tertiarySystemFill: Platform.select({
    ios: Color.ios.tertiarySystemFill,
    android: Color.android.dynamic.surfaceContainerHighest,
    default: '#eceef3',
  })!,
  systemRed: Platform.select({
    ios: Color.ios.systemRed,
    android: Color.android.dynamic.error,
    default: '#dc2626',
  })!,
};

const brandPalette = {
  light: {
    accent: '#3B52B8',
    accentSoft: 'rgba(59, 82, 184, 0.12)',
    accentBorder: 'rgba(59, 82, 184, 0.35)',
    accentText: '#FFFFFF',
  },
  dark: {
    accent: '#5C74E6',
    accentSoft: 'rgba(92, 116, 230, 0.22)',
    accentBorder: 'rgba(92, 116, 230, 0.5)',
    accentText: '#FFFFFF',
  },
} as const;

export function useBrandColors() {
  const colorScheme = useColorScheme();
  return colorScheme === 'dark' ? brandPalette.dark : brandPalette.light;
}
