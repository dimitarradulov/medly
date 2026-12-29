export const ITEM_GAP = 14;
export const DEFAULT_CARD_HEIGHT = 156;

export function getSlotTop(index: number, heights: number[], gap: number = ITEM_GAP): number {
  'worklet';
  let top = 0;
  for (let i = 0; i < index && i < heights.length; i++) {
    top += heights[i] + gap;
  }
  return top;
}

export function computeTargetIndex(
  activeIndex: number,
  draggedCenterY: number,
  heights: number[],
  gap: number = ITEM_GAP
): number {
  'worklet';
  let countAbove = 0;
  let cursorTop = 0;

  for (let i = 0; i < heights.length; i++) {
    const itemHeight = heights[i];
    if (i !== activeIndex) {
      const midpoint = cursorTop + itemHeight / 2;
      if (midpoint < draggedCenterY) {
        countAbove += 1;
      }
    }
    cursorTop += itemHeight + gap;
  }

  return Math.max(0, Math.min(heights.length - 1, countAbove));
}

export function computeTargetDeltaY(
  activeIndex: number,
  targetIndex: number,
  heights: number[],
  gap: number = ITEM_GAP
): number {
  'worklet';
  if (activeIndex === targetIndex) {
    return 0;
  }

  let delta = 0;
  if (activeIndex < targetIndex) {
    for (let i = activeIndex + 1; i <= targetIndex && i < heights.length; i++) {
      delta += heights[i] + gap;
    }
    return delta;
  }

  for (let i = targetIndex; i < activeIndex && i < heights.length; i++) {
    delta -= heights[i] + gap;
  }
  return delta;
}

export function computeSiblingShift(
  itemIndex: number,
  activeIndex: number,
  targetIndex: number,
  activeHeight: number,
  gap: number = ITEM_GAP
): number {
  'worklet';
  if (activeIndex === -1 || targetIndex === -1 || itemIndex === activeIndex) {
    return 0;
  }

  if (activeIndex < targetIndex && itemIndex > activeIndex && itemIndex <= targetIndex) {
    return -(activeHeight + gap);
  }

  if (activeIndex > targetIndex && itemIndex >= targetIndex && itemIndex < activeIndex) {
    return activeHeight + gap;
  }

  return 0;
}

export function rubberband(overshoot: number, dimension: number, constant: number = 0.55): number {
  'worklet';
  if (dimension <= 0) {
    return 0;
  }
  return (overshoot * dimension * constant) / (dimension + constant * Math.abs(overshoot));
}

export function computeDragBounds(
  activeIndex: number,
  heights: number[],
  gap: number = ITEM_GAP
): { min: number; max: number } {
  'worklet';
  if (heights.length === 0) {
    return { min: 0, max: 0 };
  }
  const slotTop = getSlotTop(activeIndex, heights, gap);
  const activeHeight = heights[activeIndex] ?? DEFAULT_CARD_HEIGHT;
  const lastIndex = heights.length - 1;
  const totalHeight = getSlotTop(lastIndex, heights, gap) + heights[lastIndex];
  return {
    min: slotTop === 0 ? 0 : -slotTop,
    max: totalHeight - activeHeight - slotTop,
  };
}

export function applyDragRubberband(
  translationY: number,
  min: number,
  max: number,
  dimension: number
): number {
  'worklet';
  if (translationY < min) {
    return min + rubberband(translationY - min, dimension);
  }
  if (translationY > max) {
    return max + rubberband(translationY - max, dimension);
  }
  return translationY;
}
