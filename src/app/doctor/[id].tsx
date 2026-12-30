import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Alert, Platform, Pressable, ScrollView, Text, View, useColorScheme } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { DoctorAvatar } from '@/components/doctor-avatar';
import { GlassSurface } from '@/components/glass-surface';
import { PlatformIcon } from '@/components/platform-icon';
import { ACTION_ICON_MAP } from '@/data/specialties';
import { useDoctors } from '@/hooks/use-doctors';
import { colors, useBrandColors } from '@/theme/colors';
import type { Doctor } from '@/types/doctor';
import { openDoctorAction, openDoctorAddress } from '@/utils/doctor-actions';

export default function DoctorDetailsScreen() {
  useColorScheme();
  const brand = useBrandColors();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { doctors, isLoaded, deleteDoctor } = useDoctors();
  const [deletingDoctor, setDeletingDoctor] = useState<Doctor | null>(null);

  if (!isLoaded) {
    return <View style={{ flex: 1 }} />;
  }

  const doctor = doctors.find((item) => item.id === id);
  const activeDoctor = doctor ?? deletingDoctor;

  if (!activeDoctor) {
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
          onPress={() => router.back()}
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

  const actionIcon = ACTION_ICON_MAP[activeDoctor.actionType];
  const workingHours = activeDoctor.workingHours?.trim();
  const address = activeDoctor.address?.trim();
  const notes = activeDoctor.notes?.trim();
  const hasDetails = Boolean(workingHours || address || notes);

  const handleConfirmDelete = (target: Doctor) => {
    setDeletingDoctor(target);
    deleteDoctor(target.id);
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/');
    }
  };

  const handleDeletePress = () => {
    const title = 'Изтриване на лекар';
    const message = `Сигурни ли сте, че искате да изтриете ${activeDoctor.name}?`;

    if (Platform.OS === 'web') {
      if (window.confirm(`${title}\n\n${message}`)) {
        handleConfirmDelete(activeDoctor);
      }
      return;
    }

    Alert.alert(title, message, [
      { text: 'Отказ', style: 'cancel' },
      {
        text: 'Изтрий',
        style: 'destructive',
        onPress: () => handleConfirmDelete(activeDoctor),
      },
    ]);
  };

  return (
    <ScrollView
      contentInsetAdjustmentBehavior="automatic"
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{
        paddingHorizontal: 20,
        paddingTop: 12,
        paddingBottom: Math.max(insets.bottom, 32),
      }}
    >
      <View style={{ alignItems: 'flex-start' }}>
        <DoctorAvatar name={activeDoctor.name} size="lg" />

        <Text
          selectable
          style={{
            marginTop: 20,
            fontSize: 28,
            fontWeight: '700',
            letterSpacing: -0.4,
            color: colors.label,
          }}
        >
          {activeDoctor.name}
        </Text>

        <Text
          selectable
          style={{
            marginTop: 4,
            fontSize: 17,
            fontWeight: '600',
            color: brand.accent,
          }}
        >
          {activeDoctor.specialty}
        </Text>
      </View>

      <Pressable
        testID="doctor-details-action-button"
        accessibilityRole="button"
        accessibilityLabel={`Запази час при ${activeDoctor.name}`}
        onPress={() => void openDoctorAction(activeDoctor)}
        style={({ pressed }) => ({
          marginTop: 24,
          backgroundColor: brand.accent,
          borderRadius: 16,
          borderCurve: 'continuous',
          paddingVertical: 16,
          paddingHorizontal: 20,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 8,
          opacity: pressed ? 0.85 : 1,
        })}
      >
        <PlatformIcon
          sf={actionIcon.sf}
          md={actionIcon.md}
          size={18}
          color={brand.accentText}
          weight="semibold"
        />
        <Text
          style={{
            fontSize: 16,
            fontWeight: '600',
            color: brand.accentText,
          }}
        >
          Запази час
        </Text>
      </Pressable>

      {hasDetails ? (
        <GlassSurface
          testID="doctor-details-info-card"
          style={{
            marginTop: 24,
            borderRadius: 24,
            borderCurve: 'continuous',
            padding: 20,
            gap: 20,
          }}
        >
          {workingHours ? (
            <View style={{ gap: 4 }}>
              <Text
                style={{
                  fontSize: 13,
                  fontWeight: '500',
                  color: colors.secondaryLabel,
                }}
              >
                Работно време
              </Text>
              <Text
                selectable
                style={{
                  fontSize: 16,
                  color: colors.label,
                  fontVariant: ['tabular-nums'],
                }}
              >
                {workingHours}
              </Text>
            </View>
          ) : null}

          {address ? (
            <Pressable
              testID="doctor-details-address-button"
              accessibilityRole="button"
              accessibilityLabel={`Отвори адрес ${address} в карти`}
              onPress={() => void openDoctorAddress(address)}
              style={({ pressed }) => ({
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 12,
                opacity: pressed ? 0.7 : 1,
              })}
            >
              <View style={{ flex: 1, gap: 4 }}>
                <Text
                  style={{
                    fontSize: 13,
                    fontWeight: '500',
                    color: colors.secondaryLabel,
                  }}
                >
                  Адрес
                </Text>
                <Text
                  selectable
                  style={{
                    fontSize: 16,
                    fontWeight: '500',
                    color: brand.accent,
                  }}
                >
                  {address}
                </Text>
              </View>
              <PlatformIcon sf="map" md="map" size={22} color={brand.accent} weight="medium" />
            </Pressable>
          ) : null}

          {notes ? (
            <View style={{ gap: 4 }}>
              <Text
                style={{
                  fontSize: 13,
                  fontWeight: '500',
                  color: colors.secondaryLabel,
                }}
              >
                Бележки
              </Text>
              <Text
                selectable
                style={{
                  fontSize: 16,
                  lineHeight: 22,
                  color: colors.label,
                }}
              >
                {notes}
              </Text>
            </View>
          ) : null}
        </GlassSurface>
      ) : null}

      <Pressable
        testID="doctor-details-edit-button"
        accessibilityRole="button"
        accessibilityLabel="Редактирай"
        onPress={() =>
          router.push({ pathname: '/edit-doctor/[id]', params: { id: activeDoctor.id } })
        }
        style={({ pressed }) => ({
          marginTop: 24,
          backgroundColor: brand.accentSoft,
          borderRadius: 16,
          borderCurve: 'continuous',
          paddingVertical: 16,
          alignItems: 'center',
          justifyContent: 'center',
          opacity: pressed ? 0.75 : 1,
        })}
      >
        <Text
          style={{
            fontSize: 16,
            fontWeight: '600',
            color: brand.accent,
          }}
        >
          Редактирай
        </Text>
      </Pressable>

      <Pressable
        testID="doctor-details-delete-button"
        accessibilityRole="button"
        accessibilityLabel="Изтрий лекаря"
        onPress={handleDeletePress}
        style={({ pressed }) => ({
          marginTop: 12,
          paddingVertical: 14,
          minHeight: 44,
          alignItems: 'center',
          justifyContent: 'center',
          opacity: pressed ? 0.6 : 1,
        })}
      >
        <Text
          style={{
            fontSize: 16,
            fontWeight: '500',
            color: colors.systemRed,
          }}
        >
          Изтрий лекаря
        </Text>
      </Pressable>
    </ScrollView>
  );
}
