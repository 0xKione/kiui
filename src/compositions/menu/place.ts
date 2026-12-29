// src/compositions/menu/place.ts: places a Menu by its trigger in browsers without CSS anchor positioning, which are
// Safari before 26 and Firefox before 147. Everywhere else, anchor-below in theme.css does it

/** Between the menu and its trigger, as anchor-below leaves */
const GAP_PX = 4;
/** The least space between the menu and the edge of the screen */
const EDGE_PX = 8;

/** The same test as anchor-below's. Without CSS.supports there's no layout to place a menu in either */
const canPlaceItself = () => globalThis.CSS?.supports?.('position-area: block-end') ?? true;

/** Under the trigger, or above it when only that side has room. With room on neither, it scrolls in the larger one */
const place = (menu: HTMLElement, trigger: HTMLElement) => {
  const anchor = trigger.getBoundingClientRect();
  const { clientWidth, clientHeight } = document.documentElement;
  const { scrollTop } = menu;
  menu.style.minWidth = `${anchor.width}px`;
  // Its own height, without the limit from last time
  menu.style.maxHeight = '';
  const { width, height } = menu.getBoundingClientRect();

  const roomBelow = clientHeight - EDGE_PX - anchor.bottom - GAP_PX;
  const roomAbove = anchor.top - GAP_PX - EDGE_PX;
  const isBelow = height <= roomBelow || roomBelow >= roomAbove;
  const room = isBelow ? roomBelow : roomAbove;
  if (height > room) {
    menu.style.maxHeight = `${room}px`;
  }
  menu.style.top = `${isBelow ? anchor.bottom + GAP_PX : anchor.top - GAP_PX - Math.min(height, room)}px`;

  const start = getComputedStyle(menu).direction === 'rtl' ? anchor.right - width : anchor.left;
  menu.style.left = `${Math.max(EDGE_PX, Math.min(start, clientWidth - width - EDGE_PX))}px`;
  // Measuring it at its own height can scroll it back
  menu.scrollTop = scrollTop;
};

/** Returns what undoes it. Does nothing where the browser places the menu itself */
export const placeByTrigger = (menu: HTMLElement, triggerRef: React.RefObject<HTMLElement | null>) => {
  if (canPlaceItself()) {
    return () => {};
  }

  const update = () => {
    if (triggerRef.current) {
      place(menu, triggerRef.current);
    }
  };
  // The menu is in the top layer, so it's placed against the screen and has to follow its trigger. Its own scrolling
  // moves nothing
  const onScroll = (event: Event) => {
    if (!(event.target instanceof Node && menu.contains(event.target))) {
      update();
    }
  };
  const stopFollowing = () => {
    window.removeEventListener('scroll', onScroll, true);
    window.removeEventListener('resize', update);
  };

  const onBeforeToggle = (event: Event) => {
    if ((event as ToggleEvent).newState === 'closed') {
      return stopFollowing();
    }
    // It has no size until it's open, so it stays unseen until then. Unlike visibility, opacity lets Menu focus an item
    Object.assign(menu.style, { opacity: '0', margin: '0', right: 'auto', bottom: 'auto' });
  };
  const onToggle = (event: Event) => {
    if ((event as ToggleEvent).newState === 'closed') {
      return;
    }
    update();
    menu.style.opacity = '';
    window.addEventListener('scroll', onScroll, { capture: true, passive: true });
    window.addEventListener('resize', update);
  };

  menu.addEventListener('beforetoggle', onBeforeToggle);
  menu.addEventListener('toggle', onToggle);
  return () => {
    stopFollowing();
    menu.removeEventListener('beforetoggle', onBeforeToggle);
    menu.removeEventListener('toggle', onToggle);
  };
};
