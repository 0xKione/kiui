import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { itHonorsTheBaseContract } from '../../../../test-utils/base-contract';
import { Button } from '../../../base/button';
import { ButtonGroup, type ButtonGroupDirection } from '../ButtonGroup';

const directions: ButtonGroupDirection[] = ['row', 'column'];

itHonorsTheBaseContract('ButtonGroup', ButtonGroup, 'div');

describe('ButtonGroup', () => {
  it('should be a group named by its aria-label that contains its buttons', async () => {
    render(
      <ButtonGroup aria-label="Plan actions">
        <Button>Cancel</Button>
        <Button>Save</Button>
      </ButtonGroup>,
    );
    const group = await screen.findByRole('group', { name: 'Plan actions' });
    expect(await within(group).findByRole('button', { name: 'Cancel' })).toBeInTheDocument();
    expect(await within(group).findByRole('button', { name: 'Save' })).toBeInTheDocument();
  });

  it("should keep each button's own data-testid", async () => {
    render(
      <ButtonGroup aria-label="Plan actions" testId="actions">
        <Button testId="cancel">Cancel</Button>
        <Button>Save</Button>
      </ButtonGroup>,
    );
    expect(await screen.findByRole('button', { name: 'Cancel' })).toHaveAttribute('data-testid', 'cancel');
    expect(await screen.findByRole('button', { name: 'Save' })).not.toHaveAttribute('data-testid');
  });

  it("should let a caller's role win", async () => {
    render(<ButtonGroup role="toolbar" aria-label="Formatting" />);
    expect(await screen.findByRole('toolbar', { name: 'Formatting' })).toBeInTheDocument();
    expect(screen.queryByRole('group')).toBeNull();
  });

  it.each(directions)('should render the %s direction', async (direction) => {
    render(<ButtonGroup direction={direction} testId="x" />);
    expect(await screen.findByTestId('x')).toMatchSnapshot();
  });
});
