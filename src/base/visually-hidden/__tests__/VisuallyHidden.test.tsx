import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { itHonorsTheBaseContract } from '../../../../test-utils/base-contract';
import { Button } from '../../button';
import { VisuallyHidden } from '../VisuallyHidden';

itHonorsTheBaseContract('VisuallyHidden', VisuallyHidden, 'span', { role: 'note', children: 'Menu' });

describe('VisuallyHidden', () => {
  it('should name the button it is in', async () => {
    render(<Button><VisuallyHidden>Close</VisuallyHidden>×</Button>);
    expect(await screen.findByRole('button', { name: /^Close/ })).toBeInTheDocument();
  });

  it('should render when focusable', async () => {
    render(<VisuallyHidden focusable testId="x"><a href="#main">Skip to content</a></VisuallyHidden>);
    expect(await screen.findByTestId('x')).toMatchSnapshot();
  });
});
