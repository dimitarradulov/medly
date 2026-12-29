import { useCallback, useLayoutEffect, useState } from 'react';
import type { LayoutChangeEvent } from 'react-native';
import { usePanGesture } from 'react-native-gesture-handler';
import Animated, {
  Easing,
  ReduceMotion,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { DoctorCard } from '@/components/doctor-card';
import type { Doctor } from '@/types/doctor';
import {
  computeSiblingShift,
  computeTargetDeltaY,
  computeTargetIndex,
  DEFAULT_CARD_HEIGHT,
  getSlotTop,
  ITEM_GAP,
} from '@/utils/sortable-math';

const EASE_OUT = Easing.bezier(0.23, 1, 0.32, 1);

const SETTLE_SPRING = {
  duration: 300,
  dampingRatio: 0.85,
  reduceMotion: ReduceMotion.System,
};

const SIBLING_SPRING = {
  duration: 300,
  dampingRatio: 1,
  reduceMotion: ReduceMotion.System,
};

interface SortableDoctorRowProps {
  doctor: Doctor;
  index: number;
  activeIndex: SharedValue<number>;
  targetIndex: SharedValue<number>;
  dragTranslationY: SharedValue<number>;
  isSettling: SharedValue<boolean>;
  itemHeights: SharedValue<number[]>;
  reducedMotion: boolean;
  onSetScrollEnabled: (enabled: boolean) => void;
  onReorder: (fromIndex: number, toIndex: number) => void;
}

function SortableDoctorRow({
  doctor,
  index,
  activeIndex,
  targetIndex,
  dragTranslationY,
  isSettling,
  itemHeights,
  reducedMotion,
  onSetScrollEnabled,
  onReorder,
}: SortableDoctorRowProps) {
  const handleLayout = useCallback(
    (event: LayoutChangeEvent) => {
      if (activeIndex.get() !== -1) {
        return;
      }
      const nextHeight = event.nativeEvent.layout.height;
      const current = itemHeights.get();
      if (current[index] === nextHeight) {
        return;
      }
      const updated = [...current];
      updated[index] = nextHeight;
      itemHeights.set(updated);
    },
    [activeIndex, index, itemHeights]
  );

  const dragGesture = usePanGesture({
    activeOffsetY: [-3, 3],
    failOffsetX: [-30, 30],
    cancelsTouchesInView: true,
    onActivate: () => {
      'worklet';
      if (isSettling.get()) {
        return;
      }
      activeIndex.set(index);
      targetIndex.set(index);
      dragTranslationY.set(0);
      scheduleOnRN(onSetScrollEnabled, false);
    },
    onUpdate: (event) => {
      'worklet';
      if (activeIndex.get() !== index || isSettling.get()) {
        return;
      }
      dragTranslationY.set(event.translationY);

      const heights = itemHeights.get();
      const activeHeight = heights[index] ?? DEFAULT_CARD_HEIGHT;
      const draggedCenterY =
        getSlotTop(index, heights, ITEM_GAP) + activeHeight / 2 + event.translationY;
      const nextTarget = computeTargetIndex(index, draggedCenterY, heights, ITEM_GAP);

      if (nextTarget !== targetIndex.get()) {
        targetIndex.set(nextTarget);
      }
    },
    onDeactivate: () => {
      'worklet';
      if (activeIndex.get() !== index || isSettling.get()) {
        return;
      }
      isSettling.set(true);

      const from = index;
      const to = targetIndex.get();
      const deltaY = computeTargetDeltaY(from, to, itemHeights.get(), ITEM_GAP);

      dragTranslationY.set(
        withSpring(deltaY, SETTLE_SPRING, (finished) => {
          'worklet';
          if (!finished) {
            return;
          }
          if (from !== to) {
            scheduleOnRN(onReorder, from, to);
          } else {
            activeIndex.set(-1);
            targetIndex.set(-1);
            dragTranslationY.set(0);
            isSettling.set(false);
          }
        })
      );
    },
    onFinalize: () => {
      'worklet';
      scheduleOnRN(onSetScrollEnabled, true);
      if (activeIndex.get() === index && !isSettling.get()) {
        activeIndex.set(-1);
        targetIndex.set(-1);
        dragTranslationY.set(0);
      }
    },
  });

  const animatedStyle = useAnimatedStyle(() => {
    const active = activeIndex.get();

    if (active === -1) {
      return {
        zIndex: 0,
        elevation: 0,
        shadowColor: '#000000',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0,
        shadowRadius: 16,
        transform: [{ translateY: 0 }, { scale: 1 }],
      };
    }

    if (active === index) {
      return {
        zIndex: 100,
        elevation: 6,
        shadowColor: '#000000',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: withTiming(0.14, { duration: 150, easing: EASE_OUT }),
        shadowRadius: 16,
        transform: [
          { translateY: dragTranslationY.get() },
          {
            scale: withTiming(reducedMotion ? 1 : 1.02, {
              duration: 150,
              easing: EASE_OUT,
            }),
          },
        ],
      };
    }

    const heights = itemHeights.get();
    const activeHeight = heights[active] ?? DEFAULT_CARD_HEIGHT;
    const shift = computeSiblingShift(index, active, targetIndex.get(), activeHeight, ITEM_GAP);

    return {
      zIndex: 0,
      elevation: 0,
      shadowColor: '#000000',
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0,
      shadowRadius: 16,
      transform: [{ translateY: withSpring(shift, SIBLING_SPRING) }, { scale: 1 }],
    };
  }, [index, reducedMotion]);

  return (
    <Animated.View onLayout={handleLayout} style={animatedStyle}>
      <DoctorCard doctor={doctor} dragGesture={dragGesture} />
    </Animated.View>
  );
}

export interface SortableDoctorListProps {
  doctors: Doctor[];
  onReorder: (fromIndex: number, toIndex: number) => void;
}

export function SortableDoctorList({ doctors, onReorder }: SortableDoctorListProps) {
  const [scrollEnabled, setScrollEnabled] = useState(true);
  const reducedMotion = useReducedMotion();

  const activeIndex = useSharedValue(-1);
  const targetIndex = useSharedValue(-1);
  const dragTranslationY = useSharedValue(0);
  const isSettling = useSharedValue(false);
  const itemHeights = useSharedValue<number[]>(doctors.map(() => DEFAULT_CARD_HEIGHT));

  const orderSignature = doctors.map((doctor) => doctor.id).join(',');
  const doctorCount = doctors.length;

  useLayoutEffect(() => {
    activeIndex.set(-1);
    targetIndex.set(-1);
    dragTranslationY.set(0);
    isSettling.set(false);

    const currentHeights = itemHeights.get();
    if (currentHeights.length !== doctorCount) {
      itemHeights.set(
        Array.from(
          { length: doctorCount },
          (_, index) => currentHeights[index] ?? DEFAULT_CARD_HEIGHT
        )
      );
    }
  }, [
    orderSignature,
    doctorCount,
    activeIndex,
    targetIndex,
    dragTranslationY,
    isSettling,
    itemHeights,
  ]);

  return (
    <Animated.ScrollView
      contentInsetAdjustmentBehavior="automatic"
      scrollEnabled={scrollEnabled}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{
        paddingHorizontal: 16,
        paddingTop: 12,
        paddingBottom: 32,
        gap: ITEM_GAP,
      }}
    >
      {doctors.map((doctor, index) => (
        <SortableDoctorRow
          key={doctor.id}
          doctor={doctor}
          index={index}
          activeIndex={activeIndex}
          targetIndex={targetIndex}
          dragTranslationY={dragTranslationY}
          isSettling={isSettling}
          itemHeights={itemHeights}
          reducedMotion={reducedMotion}
          onSetScrollEnabled={setScrollEnabled}
          onReorder={onReorder}
        />
      ))}
    </Animated.ScrollView>
  );
}
