import { useRef, useState, type ComponentRef } from 'react';
import {
  Keyboard,
  KeyboardAvoidingView,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
  useColorScheme,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { PlatformIcon } from '@/components/platform-icon';
import { SpecialtyPickerSheet } from '@/components/specialty-picker-sheet';
import {
  ACTION_TYPE_OPTIONS,
  CONTACT_FIELD_META,
  CUSTOM_SPECIALTY_OPTION,
  DOCTOR_SPECIALTIES,
} from '@/data/specialties';
import { colors, useBrandColors } from '@/theme/colors';
import type { ActionType, Doctor, NewDoctorInput } from '@/types/doctor';
import {
  normalizeActionValue,
  validateDoctorForm,
  type DoctorFormErrors,
} from '@/utils/doctor-validation';

type FocusedField =
  'name' | 'customSpecialty' | 'contact' | 'workingHours' | 'address' | 'notes' | null;

interface FieldLabelProps {
  label: string;
  optional?: boolean;
}

function FieldLabel({ label, optional = false }: FieldLabelProps) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 6 }}>
      <Text
        style={{
          fontSize: 15,
          fontWeight: '600',
          color: colors.label,
        }}
      >
        {label}
      </Text>
      {optional ? (
        <Text
          style={{
            fontSize: 13,
            fontWeight: '400',
            color: colors.secondaryLabel,
          }}
        >
          по желание
        </Text>
      ) : null}
    </View>
  );
}

interface FieldErrorProps {
  message?: string;
}

function FieldError({ message }: FieldErrorProps) {
  if (!message) {
    return null;
  }

  return (
    <Text
      accessibilityRole="alert"
      style={{
        fontSize: 13,
        color: colors.systemRed,
      }}
    >
      {message}
    </Text>
  );
}

export interface DoctorFormProps {
  initialDoctor?: Doctor;
  submitLabel: string;
  onSubmit: (input: NewDoctorInput) => void;
}

export function DoctorForm({ initialDoctor, submitLabel, onSubmit }: DoctorFormProps) {
  useColorScheme();
  const brand = useBrandColors();
  const insets = useSafeAreaInsets();

  const initialIsCustom = initialDoctor
    ? initialDoctor.isCustomSpecialty || !DOCTOR_SPECIALTIES.includes(initialDoctor.specialty)
    : false;

  const [name, setName] = useState(initialDoctor?.name ?? '');
  const [selectedSpecialty, setSelectedSpecialty] = useState(
    initialDoctor ? (initialIsCustom ? CUSTOM_SPECIALTY_OPTION : initialDoctor.specialty) : ''
  );
  const [customSpecialty, setCustomSpecialty] = useState(
    initialDoctor && initialIsCustom ? initialDoctor.specialty : ''
  );
  const [actionType, setActionType] = useState<ActionType>(initialDoctor?.actionType ?? 'phone');
  const [actionValue, setActionValue] = useState(initialDoctor?.actionValue ?? '');
  const [workingHours, setWorkingHours] = useState(initialDoctor?.workingHours ?? '');
  const [address, setAddress] = useState(initialDoctor?.address ?? '');
  const [notes, setNotes] = useState(initialDoctor?.notes ?? '');
  const [errors, setErrors] = useState<DoctorFormErrors>({});
  const [focusedField, setFocusedField] = useState<FocusedField>(null);
  const [isSpecialtySheetOpen, setIsSpecialtySheetOpen] = useState(false);

  const nameInputRef = useRef<ComponentRef<typeof TextInput>>(null);
  const customSpecialtyInputRef = useRef<ComponentRef<typeof TextInput>>(null);
  const contactInputRef = useRef<ComponentRef<typeof TextInput>>(null);
  const workingHoursInputRef = useRef<ComponentRef<typeof TextInput>>(null);
  const addressInputRef = useRef<ComponentRef<typeof TextInput>>(null);
  const notesInputRef = useRef<ComponentRef<typeof TextInput>>(null);

  const blurAllInputs = () => {
    nameInputRef.current?.blur();
    customSpecialtyInputRef.current?.blur();
    contactInputRef.current?.blur();
    workingHoursInputRef.current?.blur();
    addressInputRef.current?.blur();
    notesInputRef.current?.blur();
    Keyboard.dismiss();
  };

  const contactMeta = CONTACT_FIELD_META[actionType];
  const isCustomSpecialty = selectedSpecialty === CUSTOM_SPECIALTY_OPTION;

  const getInputStyle = (field: FocusedField, hasError = false) => ({
    backgroundColor: colors.tertiarySystemFill,
    borderRadius: 14,
    borderCurve: 'continuous' as const,
    borderWidth: 1.5,
    borderColor: hasError
      ? colors.systemRed
      : focusedField === field
        ? brand.accent
        : 'transparent',
    paddingHorizontal: 16,
    minHeight: 50,
    fontSize: 16,
    color: colors.label,
  });

  const handleSubmit = () => {
    const validationErrors = validateDoctorForm({
      name,
      selectedSpecialty,
      customSpecialty,
      actionType,
      actionValue,
      workingHours,
      address,
      notes,
    });

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    const finalSpecialty = isCustomSpecialty ? customSpecialty.trim() : selectedSpecialty.trim();

    onSubmit({
      name: name.trim(),
      specialty: finalSpecialty,
      isCustomSpecialty,
      actionType,
      actionValue: normalizeActionValue(actionType, actionValue),
      workingHours: workingHours.trim() || undefined,
      address: address.trim() || undefined,
      notes: notes.trim() || undefined,
    });
  };

  return (
    <View style={{ flex: 1 }}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={process.env.EXPO_OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          testID="doctor-form-scroll"
          contentInsetAdjustmentBehavior="automatic"
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="interactive"
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{
            paddingHorizontal: 16,
            paddingTop: 12,
            paddingBottom: 24,
            gap: 20,
          }}
        >
          <View style={{ gap: 8 }}>
            <FieldLabel label="Име" />
            <TextInput
              ref={nameInputRef}
              testID="doctor-name-input"
              accessibilityLabel="Име"
              value={name}
              onChangeText={(value) => {
                setName(value);
                if (errors.name) {
                  setErrors((prev) => ({ ...prev, name: undefined }));
                }
              }}
              onFocus={() => setFocusedField('name')}
              onBlur={() => setFocusedField((prev) => (prev === 'name' ? null : prev))}
              placeholder="д-р Мария Петрова"
              placeholderTextColor={colors.tertiaryLabel}
              autoCapitalize="words"
              autoCorrect={false}
              returnKeyType="next"
              style={getInputStyle('name', Boolean(errors.name))}
            />
            <FieldError message={errors.name} />
          </View>

          <View style={{ gap: 8 }}>
            <FieldLabel label="Специалност" />
            <Pressable
              testID="specialty-picker-button"
              accessibilityRole="button"
              accessibilityLabel="Специалност"
              onPress={() => {
                blurAllInputs();
                setIsSpecialtySheetOpen(true);
              }}
              style={({ pressed }) => ({
                backgroundColor: colors.tertiarySystemFill,
                borderRadius: 14,
                borderCurve: 'continuous',
                borderWidth: 1.5,
                borderColor: errors.specialty
                  ? colors.systemRed
                  : isSpecialtySheetOpen || selectedSpecialty
                    ? brand.accent
                    : 'transparent',
                paddingHorizontal: 16,
                minHeight: 50,
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 8,
                opacity: pressed ? 0.8 : 1,
              })}
            >
              <Text
                numberOfLines={1}
                style={{
                  flex: 1,
                  fontSize: 16,
                  color: selectedSpecialty ? colors.label : colors.secondaryLabel,
                }}
              >
                {selectedSpecialty || 'Изберете от списъка'}
              </Text>
              <PlatformIcon
                sf="chevron.down"
                md="keyboard-arrow-down"
                size={16}
                color={colors.secondaryLabel}
                weight="semibold"
              />
            </Pressable>
            <FieldError message={errors.specialty} />

            {isCustomSpecialty ? (
              <View style={{ gap: 8, marginTop: 4 }}>
                <TextInput
                  ref={customSpecialtyInputRef}
                  testID="custom-specialty-input"
                  accessibilityLabel="Друга специалност"
                  value={customSpecialty}
                  onChangeText={(value) => {
                    setCustomSpecialty(value);
                    if (errors.customSpecialty) {
                      setErrors((prev) => ({ ...prev, customSpecialty: undefined }));
                    }
                  }}
                  onFocus={() => setFocusedField('customSpecialty')}
                  onBlur={() =>
                    setFocusedField((prev) => (prev === 'customSpecialty' ? null : prev))
                  }
                  placeholder="Въведете специалност"
                  placeholderTextColor={colors.tertiaryLabel}
                  autoCapitalize="sentences"
                  style={getInputStyle('customSpecialty', Boolean(errors.customSpecialty))}
                />
                <FieldError message={errors.customSpecialty} />
              </View>
            ) : null}
          </View>

          <View style={{ gap: 10 }}>
            <FieldLabel label="Как записвате час" />
            <View
              style={{
                flexDirection: 'row',
                flexWrap: 'wrap',
                gap: 8,
              }}
            >
              {ACTION_TYPE_OPTIONS.map((option) => {
                const isSelected = option.type === actionType;
                return (
                  <Pressable
                    key={option.type}
                    testID={`action-type-${option.type}`}
                    accessibilityRole="button"
                    accessibilityLabel={option.label}
                    accessibilityState={{ selected: isSelected }}
                    onPress={() => {
                      setActionType(option.type);
                      if (errors.actionValue) {
                        setErrors((prev) => ({ ...prev, actionValue: undefined }));
                      }
                    }}
                    style={({ pressed }) => ({
                      flexDirection: 'row',
                      alignItems: 'center',
                      gap: 6,
                      paddingHorizontal: 14,
                      paddingVertical: 10,
                      borderRadius: 999,
                      backgroundColor: isSelected ? brand.accent : colors.tertiarySystemFill,
                      opacity: pressed ? 0.8 : 1,
                    })}
                  >
                    <PlatformIcon
                      sf={option.icon.sf}
                      md={option.icon.md}
                      size={15}
                      color={isSelected ? brand.accentText : colors.label}
                      weight="medium"
                    />
                    <Text
                      style={{
                        fontSize: 15,
                        fontWeight: isSelected ? '600' : '500',
                        color: isSelected ? brand.accentText : colors.label,
                      }}
                    >
                      {option.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          <View style={{ gap: 8 }}>
            <FieldLabel label={contactMeta.label} />
            <TextInput
              ref={contactInputRef}
              testID="doctor-contact-input"
              accessibilityLabel={contactMeta.label}
              value={actionValue}
              onChangeText={(value) => {
                setActionValue(value);
                if (errors.actionValue) {
                  setErrors((prev) => ({ ...prev, actionValue: undefined }));
                }
              }}
              onFocus={() => setFocusedField('contact')}
              onBlur={() => setFocusedField((prev) => (prev === 'contact' ? null : prev))}
              placeholder={contactMeta.placeholder}
              placeholderTextColor={colors.tertiaryLabel}
              keyboardType={contactMeta.keyboardType}
              autoCapitalize="none"
              autoCorrect={false}
              style={getInputStyle('contact', Boolean(errors.actionValue))}
            />
            <FieldError message={errors.actionValue} />
          </View>

          <View style={{ gap: 8 }}>
            <FieldLabel label="Работно време" optional />
            <TextInput
              ref={workingHoursInputRef}
              testID="doctor-working-hours-input"
              accessibilityLabel="Работно време"
              value={workingHours}
              onChangeText={setWorkingHours}
              onFocus={() => setFocusedField('workingHours')}
              onBlur={() => setFocusedField((prev) => (prev === 'workingHours' ? null : prev))}
              placeholder="Пон–Пет 09:00–17:00"
              placeholderTextColor={colors.tertiaryLabel}
              style={getInputStyle('workingHours')}
            />
          </View>

          <View style={{ gap: 8 }}>
            <FieldLabel label="Адрес" optional />
            <TextInput
              ref={addressInputRef}
              testID="doctor-address-input"
              accessibilityLabel="Адрес"
              value={address}
              onChangeText={setAddress}
              onFocus={() => setFocusedField('address')}
              onBlur={() => setFocusedField((prev) => (prev === 'address' ? null : prev))}
              placeholder="ул. „Оборище“ 14, София"
              placeholderTextColor={colors.tertiaryLabel}
              style={getInputStyle('address')}
            />
          </View>

          <View style={{ gap: 8 }}>
            <FieldLabel label="Бележки" optional />
            <TextInput
              ref={notesInputRef}
              testID="doctor-notes-input"
              accessibilityLabel="Бележки"
              value={notes}
              onChangeText={setNotes}
              onFocus={() => setFocusedField('notes')}
              onBlur={() => setFocusedField((prev) => (prev === 'notes' ? null : prev))}
              placeholder="Напр. Работи с НЗОК, каб. 204"
              placeholderTextColor={colors.tertiaryLabel}
              multiline
              textAlignVertical="top"
              style={[
                getInputStyle('notes'),
                {
                  minHeight: 88,
                  paddingTop: 14,
                  paddingBottom: 14,
                },
              ]}
            />
          </View>
        </ScrollView>

        <View
          style={{
            paddingHorizontal: 16,
            paddingTop: 12,
            paddingBottom: Math.max(insets.bottom, 16),
            backgroundColor: colors.systemGroupedBackground,
          }}
        >
          <Pressable
            testID="submit-doctor-button"
            accessibilityRole="button"
            accessibilityLabel={submitLabel}
            onPress={handleSubmit}
            style={({ pressed }) => ({
              backgroundColor: brand.accent,
              borderRadius: 16,
              borderCurve: 'continuous',
              paddingVertical: 16,
              alignItems: 'center',
              justifyContent: 'center',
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
              {submitLabel}
            </Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>

      <SpecialtyPickerSheet
        isPresented={isSpecialtySheetOpen}
        selectedSpecialty={selectedSpecialty}
        onSelect={(specialty) => {
          setSelectedSpecialty(specialty);
          setErrors((prev) => ({
            ...prev,
            specialty: undefined,
            customSpecialty:
              specialty === CUSTOM_SPECIALTY_OPTION ? prev.customSpecialty : undefined,
          }));
        }}
        onDismiss={() => setIsSpecialtySheetOpen(false)}
      />
    </View>
  );
}
