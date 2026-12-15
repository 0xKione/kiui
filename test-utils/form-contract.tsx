// test-utils/form-contract.tsx: what every form control does, on top of the base contract
import { render, screen } from '@testing-library/react';
import userEvent, { type UserEvent } from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

type FormContract = {
  /** Uncontrolled props that give the control `value`, such as `defaultValue` */
  props: object;
  /** What FormData should hold */
  value: string;
  /** Changes the control the way a user would */
  change: (user: UserEvent, control: HTMLElement) => Promise<unknown>;
};

export function itHonorsTheFormContract(
  name: string, Comp: React.ElementType, { props, value, change }: FormContract,
) {
  const formData = async () => new FormData(await screen.findByTestId<HTMLFormElement>('form'));

  describe(`${name} form contract`, () => {
    it('should submit its value through FormData when uncontrolled', async () => {
      render(<form data-testid="form"><Comp {...props} name="field" aria-label="Field" /></form>);
      expect((await formData()).getAll('field')).toEqual([value]);
    });
    it('should call onChange with the native event', async () => {
      const onChange = vi.fn<(event: React.ChangeEvent) => void>();
      render(<Comp {...props} onChange={onChange} aria-label="Field" testId="x" />);
      const control = await screen.findByTestId('x');
      await change(userEvent.setup(), control);
      const event = onChange.mock.lastCall?.[0];
      expect(event?.nativeEvent).toBeInstanceOf(Event);
      expect(event?.target).toBe(control);
    });
    it('should leave its value out of FormData when disabled', async () => {
      render(<form data-testid="form"><Comp {...props} name="field" aria-label="Field" disabled /></form>);
      expect((await formData()).has('field')).toBe(false);
    });
  });
}
