import { FlashList } from '@shopify/flash-list';
import { Stack, useLocalSearchParams } from 'expo-router';
import { View, useColorScheme } from 'react-native';

import { DoctorCard } from '@/components/doctor-card';
import { EmptyDoctorsState } from '@/components/empty-doctors-state';
import { MOCK_DOCTORS } from '@/data/mock-doctors';

function ItemSeparator() {
  return <View style={{ height: 14 }} />;
}

export default function HomeScreen() {
  useColorScheme();
  const { empty } = useLocalSearchParams<{ empty?: string }>();
  const doctors = empty === 'true' ? [] : MOCK_DOCTORS;

  return (
    <>
      <FlashList
        data={doctors}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <DoctorCard doctor={item} />}
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={{
          paddingHorizontal: 16,
          paddingTop: 12,
          paddingBottom: 32,
          flexGrow: doctors.length === 0 ? 1 : undefined,
        }}
        ItemSeparatorComponent={ItemSeparator}
        ListEmptyComponent={<EmptyDoctorsState />}
        showsVerticalScrollIndicator={false}
      />
      <Stack.Screen.Title large>Моите лекари</Stack.Screen.Title>
      <Stack.Toolbar placement="right">
        <Stack.Toolbar.Button icon="plus" accessibilityLabel="Добави лекар" onPress={() => {}} />
      </Stack.Toolbar>
    </>
  );
}
