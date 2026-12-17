// test-utils/field-contract.tsx: what every Form* component does with its label, hint and error
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef } from 'react';
import { describe, expect, it } from 'vitest';
import { axe } from 'vitest-axe';

type FieldContractOptions = {
  /** The label's test ID, when the label belongs to the control, as FormCheckbox's does: `x__input__label` */
  labelTestId?: string;
};

export function itHonorsTheFieldContract(
  name: string, Comp: React.ElementType, tag: string, props: object = {},
  { labelTestId = 'x__label' }: FieldContractOptions = {},
) {
  describe(`${name} field contract`, () => {
    it('should focus the control when its label is clicked', async () => {
      render(<Comp {...props} label="Field" testId="x" />);
      await userEvent.click(await screen.findByText('Field'));
      expect(await screen.findByTestId('x__input')).toHaveFocus();
    });
    it('should describe the control by its hint and error', async () => {
      render(<Comp {...props} label="Field" hint="A hint" error="An error" testId="x" />);
      expect(await screen.findByLabelText('Field')).toHaveAccessibleDescription('A hint An error');
    });
    it("should keep a caller's aria-describedby", async () => {
      render(
        <>
          <p id="more">More</p>
          <Comp {...props} label="Field" hint="A hint" aria-describedby="more" />
        </>,
      );
      expect(await screen.findByLabelText('Field')).toHaveAccessibleDescription('More A hint');
    });
    it('should have no description without a hint or an error', async () => {
      render(<Comp {...props} label="Field" />);
      expect(await screen.findByLabelText('Field')).not.toHaveAttribute('aria-describedby');
    });
    it('should be invalid and show an alert when error is set', async () => {
      render(<Comp {...props} label="Field" error="An error" />);
      expect(await screen.findByRole('alert')).toHaveTextContent('An error');
      expect(await screen.findByLabelText('Field')).toBeInvalid();
    });
    it.each([undefined, ''])('should be valid and show no alert when error is %o', async (error) => {
      render(<Comp {...props} label="Field" error={error} />);
      expect(await screen.findByLabelText('Field')).not.toHaveAttribute('aria-invalid');
      expect(screen.queryByRole('alert')).toBeNull();
    });
    it('should derive an ID for each part from its testId', async () => {
      render(<Comp {...props} label="Field" hint="A hint" error="An error" testId="x" />);
      expect(await screen.findByTestId('x')).toBeInTheDocument();
      expect(await screen.findByTestId(labelTestId)).toHaveTextContent('Field');
      expect((await screen.findByTestId('x__input')).tagName.toLowerCase()).toBe(tag);
      expect(await screen.findByTestId('x__hint')).toHaveTextContent('A hint');
      expect(await screen.findByTestId('x__error')).toHaveTextContent('An error');
    });
    it('should put trackingId on the control only', async () => {
      const { container } = render(<Comp {...props} label="Field" trackingId="a.b" testId="x" />);
      const control = await screen.findByTestId('x__input');
      expect(Array.from(container.querySelectorAll('[data-track-id]'))).toEqual([control]);
      expect(control).toHaveAttribute('data-track-id', 'a.b');
    });
    it("should pass ref and required to the control, and use a caller's id", async () => {
      const ref = createRef<HTMLElement>();
      render(<Comp {...props} label="Field" ref={ref} id="field" required />);
      const control = await screen.findByLabelText('Field');
      expect(ref.current).toBe(control);
      expect(control).toBeRequired();
      expect(control).toHaveAttribute('id', 'field');
    });
    // Covers the required marker, the layout, and className reaching the control
    it('should render with every part', async () => {
      render(
        <Comp
          {...props} label="Field" hint="A hint" error="An error" id="field" className="custom" required testId="x"
        />,
      );
      expect(await screen.findByTestId('x')).toMatchSnapshot();
    });
    it('should have no axe violations with a hint and an error', async () => {
      const { container } = render(<Comp {...props} label="Field" hint="A hint" error="An error" />);
      await screen.findByLabelText('Field');
      expect(await axe(container)).toHaveNoViolations();
    });
  });
}
