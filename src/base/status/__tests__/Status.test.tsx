import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { itHonorsTheBaseContract } from '../../../../test-utils/base-contract';
import { Status } from '../Status';

itHonorsTheBaseContract('Status', Status, 'div', { children: 'Copied' });

describe('Status', () => {
  it('should stay in place while its message changes', async () => {
    const { rerender } = render(<Status />);
    const status = await screen.findByRole('status');
    expect(status).toBeEmptyDOMElement();
    rerender(<Status>Copied</Status>);
    expect(await screen.findByRole('status')).toBe(status);
    expect(status).toHaveTextContent('Copied');
  });

  it('should render when visible', async () => {
    render(<Status visible testId="x">Copied</Status>);
    expect(await screen.findByTestId('x')).toMatchSnapshot();
  });
});
