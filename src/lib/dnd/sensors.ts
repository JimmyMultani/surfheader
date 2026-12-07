import {
  KeyboardSensor,
  PointerSensor,
  type KeyboardSensorProps,
  type PointerSensorProps,
} from '@dnd-kit/core';

/**
 * dnd-kit cancels a drag whenever the window resizes. Firefox resizes an
 * extension popup to fit its content, which can happen mid-drag (a tooltip or
 * the dragged row briefly changes the content size), so drags were cancelled
 * in the popup but not in a tab. These sensors keep dragging through resizes;
 * dnd-kit still re-measures the rows on its own.
 *
 * dnd-kit adds the listener synchronously in its constructor with a bound
 * `handleCancel`, so it can be removed right after. `sensors.test.ts` pins this.
 */
function keepDraggingOnResize(sensor: object, target: EventTarget | null) {
  const cancel = (sensor as { handleCancel?: EventListener }).handleCancel;
  const view = target instanceof Node ? target.ownerDocument?.defaultView : null;
  if (cancel && view) view.removeEventListener('resize', cancel);
}

export class PopupPointerSensor extends PointerSensor {
  constructor(props: PointerSensorProps) {
    super(props);
    keepDraggingOnResize(this, props.event.target);
  }
}

export class PopupKeyboardSensor extends KeyboardSensor {
  constructor(props: KeyboardSensorProps) {
    super(props);
    keepDraggingOnResize(this, props.event.target);
  }
}
