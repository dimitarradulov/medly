import { Pressable, Text, View, useColorScheme } from 'react-native';

import { GlassSurface } from '@/components/glass-surface';
import { PlatformIcon } from '@/components/platform-icon';
import { colors, useBrandColors } from '@/theme/colors';

export interface EmptyDoctorsStateProps {
  onAddPress?: () => void;
}

export function EmptyDoctorsState({ onAddPress }: EmptyDoctorsStateProps) {
  useColorScheme();
  const brand = useBrandColors();

  return (
    <View
      testID="empty-doctors-state"
      style={{
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 12,
        paddingVertical: 48,
      }}
    >
      <GlassSurface
        style={{
          alignSelf: 'stretch',
          borderRadius: 28,
          borderCurve: 'continuous',
          paddingHorizontal: 24,
          paddingVertical: 32,
          alignItems: 'center',
          gap: 16,
        }}
      >
        <View
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          style={{
            width: 72,
            height: 72,
            borderRadius: 36,
            backgroundColor: brand.accentSoft,
            borderWidth: 1,
            borderColor: brand.accentBorder,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <PlatformIcon
            sf="stethoscope"
            md="medical-services"
            size={34}
            color={brand.accent}
            weight="medium"
          />
        </View>

        <View style={{ alignItems: 'center', gap: 6 }}>
          <Text
            style={{
              fontSize: 20,
              fontWeight: '600',
              color: colors.label,
              textAlign: 'center',
            }}
          >
            Все още нямате лекари
          </Text>
          <Text
            style={{
              fontSize: 15,
              lineHeight: 21,
              color: colors.secondaryLabel,
              textAlign: 'center',
            }}
          >
            Добавете личния си лекар или специалист за бърз достъп с един клик.
          </Text>
        </View>

        <Pressable
          testID="empty-add-doctor-button"
          onPress={onAddPress ?? (() => {})}
          accessibilityRole="button"
          accessibilityLabel="Добави първия си лекар"
          style={({ pressed }) => ({
            marginTop: 4,
            backgroundColor: brand.accent,
            borderRadius: 14,
            borderCurve: 'continuous',
            paddingVertical: 13,
            paddingHorizontal: 20,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 8,
            opacity: pressed ? 0.85 : 1,
          })}
        >
          <PlatformIcon sf="plus" md="add" size={17} color={brand.accentText} weight="semibold" />
          <Text
            style={{
              fontSize: 15,
              fontWeight: '600',
              color: brand.accentText,
            }}
          >
            Добави първия си лекар
          </Text>
        </Pressable>
      </GlassSurface>
    </View>
  );
}
