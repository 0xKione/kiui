// test-utils/base-contract.tsx
import { render, screen } from '@testing-library/react';
import { createRef } from 'react';
import { describe, expect, it } from 'vitest';
import { axe } from 'vitest-axe';

export function itHonorsTheBaseContract(
  name: string,
  Comp: React.ElementType,
  tag: string,
  props: object = {},
  /** For an element that's only valid inside others, such as a td in a table */
  wrapper?: React.JSXElementConstructor<{ children: React.ReactNode }>,
) {
  describe(`${name} contract`, () => {
    it('should render the native element', async () => {
      render(<Comp {...props} testId="x" />, { wrapper });
      expect((await screen.findByTestId('x')).tagName.toLowerCase()).toBe(tag);
    });
    it('should write the tracking id', async () => {
      render(<Comp {...props} testId="x" trackingId="a.b.c" />, { wrapper });
      expect(await screen.findByTestId('x')).toHaveAttribute('data-track-id', 'a.b.c');
    });
    it('should forward ref and native props', async () => {
      const ref = createRef<HTMLElement>();
      render(<Comp {...props} ref={ref} aria-label="hi" testId="x" />, { wrapper });
      expect(ref.current).toBe(await screen.findByTestId('x'));
      expect(ref.current).toHaveAttribute('aria-label', 'hi');
    });
    // Classes are styling, so they're checked by snapshot rather than by asserting on them
    it('should merge className with its own classes', async () => {
      render(<Comp {...props} className="custom" testId="x" />, { wrapper });
      expect(await screen.findByTestId('x')).toMatchSnapshot();
    });
    it('should have no axe violations', async () => {
      const { container } = render(<Comp {...props} aria-label="test" />, { wrapper });
      expect(await axe(container)).toHaveNoViolations();
    });
  });
}
