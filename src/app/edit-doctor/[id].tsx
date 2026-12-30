import { router, useLocalSearchParams } from 'expo-router';
import { Pressable, ScrollView, Text, View, useColorScheme } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { DoctorForm } from '@/components/doctor-form';
import { useDoctors } from '@/hooks/use-doctors';
import { colors, useBrandColors } from '@/theme/colors';

export default function EditDoctorScreen() {
  useColorScheme();
  const brand = useBrandColors();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { doctors, isLoaded, updateDoctor } = useDoctors();

  if (!isLoaded) {
    return <View style={{ flex: 1 }} />;
  }

  const doctor = doctors.find((item) => item.id === id);

  if (!doctor) {
    return (
      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={{
          flexGrow: 1,
          alignItems: 'center',
          justifyContent: 'center',
          paddingHorizontal: 24,
          paddingBottom: Math.max(insets.bottom, 32),
          gap: 16,
        }}
      >
        <Text
          style={{
            fontSize: 18,
            fontWeight: '600',
            color: colors.label,
            textAlign: 'center',
          }}
        >
          Лекарят не е намерен
        </Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Назад"
          onPress={() => {
            if (router.canGoBack()) {
              router.back();
            } else {
              router.replace('/');
            }
          }}
          style={({ pressed }) => ({
            backgroundColor: brand.accent,
            borderRadius: 14,
            borderCurve: 'continuous',
            paddingVertical: 12,
            paddingHorizontal: 24,
            opacity: pressed ? 0.85 : 1,
          })}
        >
          <Text
            style={{
              fontSize: 16,
              fontWeight: '600',
              color: brand.accentText,
            }}
          >
            Назад
          </Text>
        </Pressable>
      </ScrollView>
    );
  }

  return (
    <DoctorForm
      key={doctor.id}
      initialDoctor={doctor}
      submitLabel="Запази промените"
      onSubmit={(input) => {
        updateDoctor(doctor.id, input);
        if (router.canGoBack()) {
          router.back();
        } else {
          router.replace({ pathname: '/doctor/[id]', params: { id: doctor.id } });
        }
      }}
    />
  );
}
