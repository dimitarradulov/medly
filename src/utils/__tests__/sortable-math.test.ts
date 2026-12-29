import {
  computeSiblingShift,
  computeTargetDeltaY,
  computeTargetIndex,
  getSlotTop,
} from '@/utils/sortable-math';

describe('sortable-math', () => {
  const heights = [100, 140, 120, 160];
  const gap = 14;

  it('computes slot tops with variable card heights', () => {
    expect(getSlotTop(0, heights, gap)).toBe(0);
    expect(getSlotTop(1, heights, gap)).toBe(114);
    expect(getSlotTop(2, heights, gap)).toBe(268);
    expect(getSlotTop(3, heights, gap)).toBe(402);
  });

  it('computes target index based on dragged item center', () => {
    // Dragging item 0 (height 100) down past item 1 midpoint (114 + 70 = 184)
    expect(computeTargetIndex(0, 170, heights, gap)).toBe(0);
    expect(computeTargetIndex(0, 190, heights, gap)).toBe(1);
    // Past item 2 midpoint (268 + 60 = 328)
    expect(computeTargetIndex(0, 340, heights, gap)).toBe(2);
    // Past last item midpoint (402 + 80 = 482)
    expect(computeTargetIndex(0, 600, heights, gap)).toBe(3);
  });

  it('computes exact target deltaY for downward and upward drops', () => {
    expect(computeTargetDeltaY(1, 1, heights, gap)).toBe(0);
    // Moving item 0 down to index 2 passes items 1 (140+14) and 2 (120+14)
    expect(computeTargetDeltaY(0, 2, heights, gap)).toBe(154 + 134);
    // Moving item 3 up to index 1 passes items 1 (140+14) and 2 (120+14)
    expect(computeTargetDeltaY(3, 1, heights, gap)).toBe(-(154 + 134));
  });

  it('computes sibling shifts during drag', () => {
    // Dragging item 0 (height 100) down to slot 2 shifts items 1 and 2 up by 114
    expect(computeSiblingShift(0, 0, 2, 100, gap)).toBe(0);
    expect(computeSiblingShift(1, 0, 2, 100, gap)).toBe(-114);
    expect(computeSiblingShift(2, 0, 2, 100, gap)).toBe(-114);
    expect(computeSiblingShift(3, 0, 2, 100, gap)).toBe(0);

    // Dragging item 3 (height 160) up to slot 1 shifts items 1 and 2 down by 174
    expect(computeSiblingShift(0, 3, 1, 160, gap)).toBe(0);
    expect(computeSiblingShift(1, 3, 1, 160, gap)).toBe(174);
    expect(computeSiblingShift(2, 3, 1, 160, gap)).toBe(174);
    expect(computeSiblingShift(3, 3, 1, 160, gap)).toBe(0);
  });
});
