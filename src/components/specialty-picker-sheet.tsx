import { Keyboard, Modal, Pressable, ScrollView, Text, View, useColorScheme } from 'react-native';

import { PlatformIcon } from '@/components/platform-icon';
import { DOCTOR_SPECIALTIES } from '@/data/specialties';
import { colors, useBrandColors } from '@/theme/colors';

export interface SpecialtyPickerSheetProps {
  isPresented: boolean;
  selectedSpecialty: string;
  onSelect: (specialty: string) => void;
  onDismiss: () => void;
}

export function SpecialtyPickerSheet({
  isPresented,
  selectedSpecialty,
  onSelect,
  onDismiss,
}: SpecialtyPickerSheetProps) {
  useColorScheme();
  const brand = useBrandColors();

  return (
    <Modal
      visible={isPresented}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onDismiss}
      onDismiss={() => Keyboard.dismiss()}
    >
      <View
        style={{
          flex: 1,
          backgroundColor: colors.systemGroupedBackground,
          paddingTop: 16,
        }}
      >
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            paddingHorizontal: 20,
            paddingBottom: 12,
            borderBottomWidth: 0.5,
            borderBottomColor: colors.separator,
          }}
        >
          <Text
            style={{
              fontSize: 18,
              fontWeight: '600',
              color: colors.label,
            }}
          >
            Специалност
          </Text>
          <Pressable
            onPress={onDismiss}
            accessibilityRole="button"
            accessibilityLabel="Затвори"
            hitSlop={8}
            style={({ pressed }) => ({
              width: 32,
              height: 32,
              borderRadius: 16,
              backgroundColor: colors.tertiarySystemFill,
              alignItems: 'center',
              justifyContent: 'center',
              opacity: pressed ? 0.7 : 1,
            })}
          >
            <PlatformIcon
              sf="xmark"
              md="close"
              size={15}
              color={colors.secondaryLabel}
              weight="semibold"
            />
          </Pressable>
        </View>

        <ScrollView
          style={{ flex: 1 }}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{
            paddingHorizontal: 16,
            paddingTop: 12,
            paddingBottom: 32,
          }}
        >
          <View
            style={{
              backgroundColor: colors.secondarySystemGroupedBackground,
              borderRadius: 16,
              borderCurve: 'continuous',
              overflow: 'hidden',
            }}
          >
            {DOCTOR_SPECIALTIES.map((specialty, index) => {
              const isSelected = specialty === selectedSpecialty;
              const isLast = index === DOCTOR_SPECIALTIES.length - 1;

              return (
                <Pressable
                  key={specialty}
                  testID={`specialty-option-${specialty}`}
                  accessibilityRole="button"
                  accessibilityLabel={specialty}
                  accessibilityState={{ selected: isSelected }}
                  onPress={() => {
                    onSelect(specialty);
                    onDismiss();
                  }}
                  style={({ pressed }) => ({
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    paddingHorizontal: 16,
                    minHeight: 50,
                    backgroundColor: pressed ? colors.tertiarySystemFill : 'transparent',
                    borderBottomWidth: isLast ? 0 : 0.5,
                    borderBottomColor: colors.separator,
                  })}
                >
                  <Text
                    style={{
                      fontSize: 16,
                      fontWeight: isSelected ? '600' : '400',
                      color: isSelected ? brand.accent : colors.label,
                    }}
                  >
                    {specialty}
                  </Text>
                  {isSelected ? (
                    <PlatformIcon
                      sf="checkmark"
                      md="check"
                      size={18}
                      color={brand.accent}
                      weight="semibold"
                    />
                  ) : null}
                </Pressable>
              );
            })}
          </View>
        </ScrollView>
      </View>
    </Modal>
  );
}
