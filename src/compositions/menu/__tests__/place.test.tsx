import { act, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Button } from '../../../base/button';
import { Menu, MenuItem } from '../Menu';

const SCREEN = { width: 390, height: 800 };
const TRIGGER = { width: 100, height: 48 };
const MENU = { width: 300, height: 160 };

const rect = (left: number, top: number, { width, height }: { width: number; height: number }) =>
  new DOMRect(left, top, width, height);

type Place = { left: number; top: number; screenHeight?: number; dir?: 'rtl' };

/** jsdom has no layout, so the trigger, the menu and the screen get their sizes here */
const openMenu = async ({ left, top, screenHeight = SCREEN.height, dir }: Place) => {
  vi.spyOn(document.documentElement, 'clientWidth', 'get').mockReturnValue(SCREEN.width);
  vi.spyOn(document.documentElement, 'clientHeight', 'get').mockReturnValue(screenHeight);
  const { unmount } = render(
    <div dir={dir} style={{ direction: dir }}>
      <Menu trigger={<Button>Options</Button>} testId="x"><MenuItem>Rename</MenuItem></Menu>
    </div>,
  );
  const trigger = await screen.findByRole('button', { name: 'Options' });
  const menu = await screen.findByTestId('x');
  const moveTrigger = (y: number) => { trigger.getBoundingClientRect = () => rect(left, y, TRIGGER); };
  moveTrigger(top);
  menu.getBoundingClientRect = () => rect(0, 0, MENU);
  await act(async () => {
    menu.showPopover();
    await new Promise((resolve) => { setTimeout(resolve); });
  });
  return { menu, moveTrigger, unmount };
};

// Its whole job is these inline positions, so the tests read them. They aren't the menu's look
const placeOf = ({ style }: HTMLElement) => ({ left: style.left, top: style.top, maxHeight: style.maxHeight });

describe('a Menu without CSS anchor positioning', () => {
  beforeEach(() => { vi.spyOn(CSS, 'supports').mockReturnValue(false); });
  afterEach(() => { vi.restoreAllMocks(); });

  it('should open under its trigger, at least as wide, with focus on the first item', async () => {
    const { menu } = await openMenu({ left: 20, top: 100 });
    expect(placeOf(menu)).toEqual({ left: '20px', top: '152px', maxHeight: '' });
    expect(menu.style.minWidth).toBe('100px');
    expect(menu.style.opacity).toBe('');
    expect(await screen.findByRole('menuitem', { name: 'Rename' })).toHaveFocus();
  });

  it('should stay unseen until it is placed', async () => {
    render(<Menu trigger={<Button>Options</Button>} testId="x"><MenuItem>Rename</MenuItem></Menu>);
    const menu = await screen.findByTestId('x');
    menu.showPopover();
    expect(menu.style.opacity).toBe('0');
  });

  it('should open above when only that side has room', async () => {
    const { menu } = await openMenu({ left: 20, top: 700 });
    expect(placeOf(menu)).toEqual({ left: '20px', top: '536px', maxHeight: '' });
  });

  it('should stay on the screen sideways', async () => {
    const { menu } = await openMenu({ left: 280, top: 100 });
    expect(placeOf(menu).left).toBe('82px');
  });

  it("should line up with the trigger's right edge in a right-to-left page", async () => {
    const { menu } = await openMenu({ left: 280, top: 100, dir: 'rtl' });
    expect(placeOf(menu).left).toBe('80px');
  });

  it.each([
    ['below', 40, { left: '20px', top: '92px', maxHeight: '100px' }],
    ['above', 112, { left: '20px', top: '8px', maxHeight: '100px' }],
  ])('should fit the larger side, %s, when neither has room', async (_, top, expected) => {
    const { menu } = await openMenu({ left: 20, top, screenHeight: 200 });
    expect(placeOf(menu)).toEqual(expected);
  });

  it('should follow its trigger as the page scrolls or resizes, until it closes', async () => {
    const { menu, moveTrigger } = await openMenu({ left: 20, top: 300 });
    moveTrigger(200);
    document.dispatchEvent(new Event('scroll'));
    expect(placeOf(menu).top).toBe('252px');
    moveTrigger(180);
    window.dispatchEvent(new Event('resize'));
    expect(placeOf(menu).top).toBe('232px');

    menu.hidePopover();
    moveTrigger(100);
    document.dispatchEvent(new Event('scroll'));
    expect(placeOf(menu).top).toBe('232px');
  });

  it('should stop following when it is removed while open', async () => {
    const { menu, moveTrigger, unmount } = await openMenu({ left: 20, top: 300 });
    unmount();
    moveTrigger(200);
    document.dispatchEvent(new Event('scroll'));
    expect(placeOf(menu).top).toBe('352px');
  });

  // Placing it again would measure it at its full height, which scrolls it back
  it('should not place itself again when it scrolls', async () => {
    const { menu, moveTrigger } = await openMenu({ left: 20, top: 300 });
    moveTrigger(200);
    menu.dispatchEvent(new Event('scroll'));
    expect(placeOf(menu).top).toBe('352px');
  });
});

describe('a Menu with CSS anchor positioning', () => {
  afterEach(() => { vi.restoreAllMocks(); });

  it('should leave its place to the browser', async () => {
    vi.spyOn(CSS, 'supports').mockReturnValue(true);
    const { menu } = await openMenu({ left: 20, top: 100 });
    expect(placeOf(menu)).toEqual({ left: '', top: '', maxHeight: '' });
  });
});
