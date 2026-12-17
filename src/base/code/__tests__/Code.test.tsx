import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { itHonorsTheBaseContract } from '../../../../test-utils/base-contract';
import { Code, Pre } from '../Code';

itHonorsTheBaseContract('Code', Code, 'code', { children: 'pnpm build' });
itHonorsTheBaseContract('Pre', Pre, 'pre', { children: 'pnpm build' });

describe('Pre', () => {
  it('should be reachable by keyboard, so it can be scrolled', async () => {
    render(<Pre testId="x"><Code>pnpm build</Code></Pre>);
    await userEvent.tab();
    expect(await screen.findByTestId('x')).toHaveFocus();
  });
});
