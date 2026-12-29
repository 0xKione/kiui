// src/test-utils/setup.ts: stand-ins for the modal dialogs and popovers that jsdom lacks, published as
// @kiui/react/test-utils/setup for an app's Vitest setupFiles. It imports nothing, so it works with any test library.
// Each part checks first, because a setup file can run once per test file on the same page, and jsdom may add its own

if (!('showModal' in HTMLDialogElement.prototype)) {
  installDialogs();
}
if (!('showPopover' in HTMLElement.prototype)) {
  installPopovers();
}

function installDialogs() {
  // jsdom has no modal dialogs. These open and close one, and like a browser they send the close event late.
  // They don't move focus or handle Escape, so check those in a real browser
  HTMLDialogElement.prototype.showModal = function showModal(this: HTMLDialogElement) {
    this.open = true;
  };
  HTMLDialogElement.prototype.close = function close(this: HTMLDialogElement) {
    if (!this.open) {
      return;
    }
    this.open = false;
    setTimeout(() => this.dispatchEvent(new Event('close')));
  };
}

function installPopovers() {
  // jsdom has no popovers. These show and hide one, and like a browser they send beforetoggle at once and toggle
  // late. A click on a button with popovertarget toggles its popover, and matches(':popover-open') knows which are
  // open. They don't place a popover, close it on Escape or an outside click, or move focus, so check those in a
  // real browser
  const openPopovers = new WeakSet<Element>();

  // jsdom hides every popover, because none ever matches :popover-open in its own styles. This shows the open ones
  const shownStyle = document.createElement('style');
  shownStyle.textContent = '[popover][data-test-popover-open] { display: block; }';
  document.head.append(shownStyle);

  const toggleEvent = (type: string, newState: 'open' | 'closed', cancelable = false) =>
    Object.assign(new Event(type, { cancelable }), { oldState: newState === 'open' ? 'closed' : 'open', newState });

  HTMLElement.prototype.showPopover = function showPopover(this: HTMLElement) {
    if (openPopovers.has(this) || !this.dispatchEvent(toggleEvent('beforetoggle', 'open', true))) {
      return;
    }
    openPopovers.add(this);
    this.setAttribute('data-test-popover-open', '');
    setTimeout(() => this.dispatchEvent(toggleEvent('toggle', 'open')));
  };
  HTMLElement.prototype.hidePopover = function hidePopover(this: HTMLElement) {
    if (!openPopovers.has(this)) {
      return;
    }
    this.dispatchEvent(toggleEvent('beforetoggle', 'closed'));
    openPopovers.delete(this);
    this.removeAttribute('data-test-popover-open');
    setTimeout(() => this.dispatchEvent(toggleEvent('toggle', 'closed')));
  };
  HTMLElement.prototype.togglePopover = function togglePopover(this: HTMLElement) {
    if (openPopovers.has(this)) {
      this.hidePopover();
    } else {
      this.showPopover();
    }
    return openPopovers.has(this);
  };

  const { matches } = Element.prototype as { matches: (this: Element, selectors: string) => boolean };
  Element.prototype.matches = function popoverMatches(this: Element, selectors: string) {
    return selectors === ':popover-open' ? openPopovers.has(this) : matches.call(this, selectors);
  } as Element['matches'];

  // After React's own handlers, which run on the root inside the document
  document.addEventListener('click', (event) => {
    const invoker = (event.target as Element).closest?.<HTMLButtonElement>('button[popovertarget]');
    if (!invoker || invoker.disabled || event.defaultPrevented) {
      return;
    }
    document.getElementById(invoker.getAttribute('popovertarget') ?? '')?.togglePopover();
  });
}
