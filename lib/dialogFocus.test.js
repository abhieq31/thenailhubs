import { describe, it, expect } from 'vitest';
import { tabTrapTarget } from './dialogFocus';

function el() {
  return { contains() { return false; } };
}

describe('tabTrapTarget', () => {
  const container = {
    contains(node) {
      return node === first || node === middle || node === last;
    },
  };
  const first = el();
  const middle = el();
  const last = el();
  const items = [first, middle, last];

  it('wraps forward from the last control and backward from the first', () => {
    expect(tabTrapTarget(last, items, false, container)).toBe(first);
    expect(tabTrapTarget(first, items, true, container)).toBe(last);
  });

  it('leaves Tab alone when focus is already on a middle control', () => {
    expect(tabTrapTarget(middle, items, false, container)).toBeNull();
    expect(tabTrapTarget(middle, items, true, container)).toBeNull();
  });

  it('pulls focus back in when it sits on the dialog container or outside it', () => {
    expect(tabTrapTarget(container, items, true, container)).toBe(last);
    expect(tabTrapTarget(container, items, false, container)).toBe(first);
    expect(tabTrapTarget(el(), items, true, container)).toBe(last);
  });
});
