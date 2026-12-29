import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { itHonorsTheBaseContract } from '../../../../test-utils/base-contract';
import { Section } from '../Section';

itHonorsTheBaseContract('Section', Section, 'section', { children: 'My projects' });

describe('Section', () => {
  it('should be a landmark named by its heading', async () => {
    render(<Section aria-labelledby="projects"><h2 id="projects">Projects</h2></Section>);
    expect(await screen.findByRole('region', { name: 'Projects' })).toBeInTheDocument();
  });

  it('should reject a missing name', async () => {
    // @ts-expect-error: aria-label or aria-labelledby is required
    render(<Section testId="x">My projects</Section>);
    expect(await screen.findByTestId('x')).toBeInTheDocument();
    expect(screen.queryByRole('region')).toBeNull();
  });
});
