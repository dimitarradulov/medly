import { router, Stack, useLocalSearchParams, useRootNavigationState } from 'expo-router';
import { useEffect } from 'react';
import { ScrollView, View, useColorScheme } from 'react-native';

import { EmptyDoctorsState } from '@/components/empty-doctors-state';
import { SortableDoctorList } from '@/components/sortable-doctor-list';
import { useDoctors } from '@/hooks/use-doctors';

export default function HomeScreen() {
  useColorScheme();
  const { empty, reset } = useLocalSearchParams<{ empty?: string; reset?: string }>();
  const { doctors, isLoaded, reorder, reset: resetDoctorsList } = useDoctors();
  const rootNavigationState = useRootNavigationState();

  useEffect(() => {
    if (reset !== 'true') {
      return;
    }

    let cancelled = false;
    void resetDoctorsList().then(() => {
      if (!cancelled && rootNavigationState?.key) {
        router.setParams({ reset: undefined });
      }
    });

    return () => {
      cancelled = true;
    };
  }, [reset, resetDoctorsList, rootNavigationState?.key]);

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
          <EmptyDoctorsState onAddPress={() => router.push('/add-doctor')} />
        </ScrollView>
      ) : !isLoaded ? (
        <View style={{ flex: 1 }} />
      ) : (
        <SortableDoctorList
          doctors={doctors}
          onReorder={reorder}
          onDoctorPress={(doctor) =>
            router.push({ pathname: '/doctor/[id]', params: { id: doctor.id } })
          }
        />
      )}
      <Stack.Screen.Title large>Моите лекари</Stack.Screen.Title>
      <Stack.Toolbar placement="right">
        <Stack.Toolbar.Button
          icon="plus"
          accessibilityLabel="Добави лекар"
          onPress={() => router.push('/add-doctor')}
        />
      </Stack.Toolbar>
    </>
  );
}
