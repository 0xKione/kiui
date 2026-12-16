// test-utils/tracking-contract.tsx: what a component that reports to @kiui/react/tracking does
import { render, screen } from '@testing-library/react';
import userEvent, { type UserEvent } from '@testing-library/user-event';
import { createRef, StrictMode } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { TRACK_EVENT } from '../src/core';

type TrackingContract = {
  props?: object;
  action: string;
  /** The caller's handler that runs before the announcement, such as 'onClick' */
  handler?: string;
  /** Makes the component act the way a user would */
  act: (user: UserEvent, el: HTMLElement) => Promise<unknown>;
};

// Every announcement on the page, as '<data-testid> <action>', in order
let heard: string[] = [];
const listener = (event: Event) => {
  const el = event.composedPath()[0] as HTMLElement;
  heard.push(`${el.dataset.testid} ${(event as CustomEvent<string>).detail}`);
};
const listen = () => {
  heard = [];
  document.addEventListener(TRACK_EVENT, listener);
  return heard;
};

afterEach(() => document.removeEventListener(TRACK_EVENT, listener));

export function itAnnouncesWhenTracked(
  name: string, Comp: React.ElementType, { props = {}, action, handler, act }: TrackingContract,
) {
  describe(`${name} tracking contract`, () => {
    it(`should announce ${action} when it has a trackingId, after the caller's own handler`, async () => {
      const heard = listen();
      const handlers = handler ? { [handler]: () => heard.push('handler') } : {};
      render(<Comp {...props} {...handlers} testId="x" trackingId="a.b" />);
      await act(userEvent.setup(), await screen.findByTestId('x'));
      expect(heard).toEqual(handler ? ['handler', `x ${action}`] : [`x ${action}`]);
    });
    it('should announce nothing without a trackingId', async () => {
      const heard = listen();
      render(<Comp {...props} testId="x" />);
      await act(userEvent.setup(), await screen.findByTestId('x'));
      expect(heard).toEqual([]);
    });
    it('should still forward ref when it has a trackingId', async () => {
      const ref = createRef<HTMLElement>();
      render(<Comp {...props} ref={ref} testId="x" trackingId="a.b" />);
      expect(ref.current).toBe(await screen.findByTestId('x'));
    });
  });
}

/** Text fields report the native change, once, when they lose focus */
export function itAnnouncesChangeOnBlur(name: string, Comp: React.ElementType) {
  describe(`${name} change tracking`, () => {
    // StrictMode attaches the ref callback twice, and its cleanup must leave one listener
    it('should announce nothing while typing, then one change when it loses focus', async () => {
      const heard = listen();
      const user = userEvent.setup();
      render(<StrictMode><Comp aria-label="Field" testId="x" trackingId="a.b" /></StrictMode>);
      await user.type(await screen.findByTestId('x'), 'ada');
      expect(heard).toEqual([]);
      await user.tab();
      expect(heard).toEqual(['x change']);
    });
    it("should fill a caller's callback ref, and clean up after it", async () => {
      const cleanup = vi.fn<() => void>();
      const ref = vi.fn<(el: HTMLElement | null) => () => void>(() => cleanup);
      const { unmount } = render(<Comp ref={ref} testId="x" trackingId="a.b" />);
      expect(ref).toHaveBeenLastCalledWith(await screen.findByTestId('x'));
      unmount();
      expect(cleanup).toHaveBeenCalledOnce();
    });
    it('should stop announcing once unmounted', async () => {
      const heard = listen();
      const { unmount } = render(<Comp testId="x" trackingId="a.b" />);
      const el = await screen.findByTestId('x');
      unmount();
      el.dispatchEvent(new Event('change', { bubbles: true }));
      expect(heard).toEqual([]);
    });
  });
}
