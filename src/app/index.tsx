import { Stack, useLocalSearchParams } from 'expo-router';
import { ScrollView, View, useColorScheme } from 'react-native';

import { EmptyDoctorsState } from '@/components/empty-doctors-state';
import { SortableDoctorList } from '@/components/sortable-doctor-list';
import { useDoctors } from '@/hooks/use-doctors';

export default function HomeScreen() {
  useColorScheme();
  const { empty } = useLocalSearchParams<{ empty?: string }>();
  const { doctors, isLoaded, reorder } = useDoctors();

  const showEmpty = empty === 'true' || (isLoaded && doctors.length === 0);

  return (
    <>
      {showEmpty ? (
        <ScrollView
          contentInsetAdjustmentBehavior="automatic"
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{
            paddingHorizontal: 16,
            paddingTop: 12,
            paddingBottom: 32,
            flexGrow: 1,
          }}
        >
          <EmptyDoctorsState />
        </ScrollView>
      ) : !isLoaded ? (
        <View style={{ flex: 1 }} />
      ) : (
        <SortableDoctorList doctors={doctors} onReorder={reorder} />
      )}
      <Stack.Screen.Title large>Моите лекари</Stack.Screen.Title>
      <Stack.Toolbar placement="right">
        <Stack.Toolbar.Button icon="plus" accessibilityLabel="Добави лекар" onPress={() => {}} />
      </Stack.Toolbar>
    </>
  );
}
