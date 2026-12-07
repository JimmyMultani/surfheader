// @vitest-environment happy-dom
import { KeyboardSensor, PointerSensor } from '@dnd-kit/core';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { PopupKeyboardSensor, PopupPointerSensor } from './sensors';

type SensorClass = new (props: never) => { handleCancel?: () => void };

/** Starts a sensor on a fresh element, then fires a window resize. Returns whether it cancelled. */
function cancelsOnResize(Sensor: SensorClass): boolean {
  const element = document.createElement('button');
  document.body.append(element);
  const onCancel = vi.fn();
  const event = new MouseEvent('pointerdown', { clientX: 0, clientY: 0 });
  Object.defineProperty(event, 'target', { value: element });
  const props = {
    active: 'row',
    activeNode: { node: { current: element } },
    event,
    context: {
      current: {
        collisionRect: null,
        droppableRects: new Map(),
        droppableContainers: new Map(),
        over: null,
      },
    },
    options: {},
    onStart: vi.fn(),
    onMove: vi.fn(),
    onEnd: vi.fn(),
    onCancel,
    onAbort: vi.fn(),
    onPending: vi.fn(),
  };
  new Sensor(props as never);
  window.dispatchEvent(new Event('resize'));
  return onCancel.mock.calls.length > 0;
}

afterEach(() => {
  document.body.innerHTML = '';
});

describe('popup-safe sensors', () => {
  it("relies on dnd-kit's default sensors cancelling on resize", () => {
    expect(cancelsOnResize(PointerSensor as unknown as SensorClass)).toBe(true);
    expect(cancelsOnResize(KeyboardSensor as unknown as SensorClass)).toBe(true);
  });

  it('keep dragging when the window resizes', () => {
    expect(cancelsOnResize(PopupPointerSensor as unknown as SensorClass)).toBe(false);
    expect(cancelsOnResize(PopupKeyboardSensor as unknown as SensorClass)).toBe(false);
  });
});
