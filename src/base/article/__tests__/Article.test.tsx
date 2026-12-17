import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { itHonorsTheBaseContract } from '../../../../test-utils/base-contract';
import { Article } from '../Article';

itHonorsTheBaseContract('Article', Article, 'article', { children: 'A post' });

describe('Article', () => {
  it('should be an article', async () => {
    render(<Article aria-label="Lake map">A post</Article>);
    expect(await screen.findByRole('article', { name: 'Lake map' })).toBeInTheDocument();
  });
});
