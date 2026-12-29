import type MaterialIcons from '@expo/vector-icons/MaterialIcons';
import type { SFSymbol } from 'expo-symbols';
import type { ComponentProps } from 'react';
import { Pressable, Text, View, useColorScheme } from 'react-native';
import { GestureDetector, type PanGesture } from 'react-native-gesture-handler';

import { DoctorAvatar } from '@/components/doctor-avatar';
import { GlassSurface } from '@/components/glass-surface';
import { PlatformIcon } from '@/components/platform-icon';
import { colors, useBrandColors } from '@/theme/colors';
import type { ActionType, Doctor } from '@/types/doctor';

const ACTION_ICON_MAP: Record<
  ActionType,
  { sf: SFSymbol; md: ComponentProps<typeof MaterialIcons>['name'] }
> = {
  website: { sf: 'globe', md: 'language' },
  viber: { sf: 'message.fill', md: 'chat-bubble' },
  whatsapp: { sf: 'bubble.left.and.bubble.right.fill', md: 'forum' },
  superdoc: { sf: 'calendar', md: 'calendar-today' },
  phone: { sf: 'phone.fill', md: 'phone' },
};

export interface DoctorCardProps {
  doctor: Doctor;
  onPress?: () => void;
  onActionPress?: () => void;
  dragGesture?: PanGesture;
}

export function DoctorCard({ doctor, onPress, onActionPress, dragGesture }: DoctorCardProps) {
  useColorScheme();
  const brand = useBrandColors();
  const actionIcon = ACTION_ICON_MAP[doctor.actionType];

  const dragHandle = (
    <View
      testID={`doctor-drag-handle-${doctor.id}`}
      accessibilityLabel="Пренареди"
      accessibilityHint="Плъзнете нагоре или надолу, за да пренаредите"
      style={{
        minWidth: 44,
        minHeight: 44,
        marginRight: -8,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <PlatformIcon
        sf="line.3.horizontal"
        md="drag-handle"
        size={20}
        color={colors.tertiaryLabel}
      />
    </View>
  );

  return (
    <GlassSurface
      testID={`doctor-card-${doctor.id}`}
      style={{
        borderRadius: 24,
        borderCurve: 'continuous',
        padding: 16,
        gap: 14,
      }}
    >
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: 12,
        }}
      >
        <Pressable
          onPress={onPress}
          accessibilityRole="button"
          accessibilityLabel={`${doctor.name}, ${doctor.specialty}`}
          style={({ pressed }) => ({
            flex: 1,
            flexDirection: 'row',
            alignItems: 'center',
            gap: 12,
            opacity: pressed && onPress ? 0.7 : 1,
          })}
        >
          <DoctorAvatar name={doctor.name} />

          <View style={{ flex: 1, gap: 2 }}>
            <Text
              selectable
              numberOfLines={2}
              style={{
                fontSize: 17,
                fontWeight: '600',
                color: colors.label,
              }}
            >
              {doctor.name}
            </Text>

            <Text
              selectable
              numberOfLines={1}
              style={{
                fontSize: 14,
                fontWeight: '500',
                color: brand.accent,
              }}
            >
              {doctor.specialty}
            </Text>

            {doctor.workingHours ? (
              <Text
                selectable
                numberOfLines={1}
                style={{
                  fontSize: 13,
                  color: colors.secondaryLabel,
                  fontVariant: ['tabular-nums'],
                }}
              >
                {doctor.workingHours}
              </Text>
            ) : null}
          </View>
        </Pressable>

        {dragGesture ? (
          <GestureDetector gesture={dragGesture}>{dragHandle}</GestureDetector>
        ) : (
          dragHandle
        )}
      </View>

      <Pressable
        testID={`doctor-action-${doctor.id}`}
        onPress={onActionPress ?? (() => {})}
        accessibilityRole="button"
        accessibilityLabel={`Запази час при ${doctor.name}`}
        style={({ pressed }) => ({
          backgroundColor: brand.accent,
          borderRadius: 14,
          borderCurve: 'continuous',
          paddingVertical: 13,
          paddingHorizontal: 16,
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
          size={17}
          color={brand.accentText}
          weight="semibold"
        />
        <Text
          style={{
            fontSize: 15,
            fontWeight: '600',
            color: brand.accentText,
          }}
        >
          Запази час
        </Text>
      </Pressable>
    </GlassSurface>
  );
}
