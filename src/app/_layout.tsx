import { DarkTheme, DefaultTheme, ThemeProvider } from 'expo-router/react-navigation';
import { Stack } from 'expo-router/stack';
import { StatusBar } from 'expo-status-bar';
import { useColorScheme } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { DoctorsProvider } from '@/context/doctors-context';
import { colors } from '@/theme/colors';

export default function RootLayout() {
  const colorScheme = useColorScheme();

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
        <DoctorsProvider>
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
            <Stack.Screen
              name="add-doctor"
              options={{ title: 'Нов лекар', headerLargeTitleEnabled: false }}
            />
            <Stack.Screen
              name="doctor/[id]"
              options={{ title: '', headerLargeTitleEnabled: false }}
            />
            <Stack.Screen
              name="edit-doctor/[id]"
              options={{ title: 'Редактирай лекар', headerLargeTitleEnabled: false }}
            />
          </Stack>
        </DoctorsProvider>
      </ThemeProvider>
    </GestureHandlerRootView>
  );
}
