import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { itHonorsTheBaseContract } from '../../../../test-utils/base-contract';
import { Nav } from '../Nav';

itHonorsTheBaseContract('Nav', Nav, 'nav', { children: 'Links' });

describe('Nav', () => {
  it('should be a navigation landmark, named by aria-label', async () => {
    render(<Nav aria-label="Docs"><a href="/">Home</a></Nav>);
    expect(await screen.findByRole('navigation', { name: 'Docs' })).toBeInTheDocument();
  });
});
