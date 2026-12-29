import { DarkTheme, DefaultTheme, ThemeProvider } from 'expo-router/react-navigation';
import { Stack } from 'expo-router/stack';
import { StatusBar } from 'expo-status-bar';
import { useColorScheme } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { colors } from '@/theme/colors';

export default function RootLayout() {
  const colorScheme = useColorScheme();

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
        <StatusBar style="auto" />
        <Stack
          screenOptions={{
            headerTransparent: true,
            headerShadowVisible: false,
            headerLargeTitleShadowVisible: false,
            headerLargeStyle: { backgroundColor: 'transparent' },
            headerTitleStyle: { color: colors.label },
            headerLargeTitleEnabled: true,
            headerBlurEffect: 'none',
            headerBackButtonDisplayMode: 'minimal',
            contentStyle: { backgroundColor: colors.systemGroupedBackground },
          }}
        >
          <Stack.Screen name="index" options={{ title: 'Моите лекари' }} />
        </Stack>
      </ThemeProvider>
    </GestureHandlerRootView>
  );
}
