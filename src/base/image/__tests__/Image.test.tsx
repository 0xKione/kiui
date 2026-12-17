import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { itHonorsTheBaseContract } from '../../../../test-utils/base-contract';
import { Image, type ImageFit, type ImageRatio } from '../Image';

const ratios: ImageRatio[] = ['1/1', '4/3', '3/2', '16/9'];
const fits: ImageFit[] = ['cover', 'contain'];

itHonorsTheBaseContract('Image', Image, 'img', { alt: 'A lake', src: '/lake.jpg' });

describe('Image', () => {
  it('should be named by its alt', async () => {
    render(<Image src="/lake.jpg" alt="A lake" loading="lazy" />);
    expect(await screen.findByRole('img', { name: 'A lake' })).toHaveAttribute('loading', 'lazy');
  });

  it('should be hidden from screen readers when its alt is empty', async () => {
    render(<Image src="/dots.svg" alt="" testId="x" />);
    expect(await screen.findByTestId('x')).toHaveAttribute('alt', '');
    expect(screen.queryByRole('img')).toBeNull();
  });

  it.each(ratios)('should render the %s ratio', async (ratio) => {
    render(<Image src="/lake.jpg" alt="A lake" ratio={ratio} testId="x" />);
    expect(await screen.findByTestId('x')).toMatchSnapshot();
  });

  it.each(fits)('should render the %s fit', async (fit) => {
    render(<Image src="/lake.jpg" alt="A lake" fit={fit} testId="x" />);
    expect(await screen.findByTestId('x')).toMatchSnapshot();
  });

  it('should reject a missing alt', async () => {
    // @ts-expect-error: alt is required
    render(<Image src="/lake.jpg" testId="x" />);
    expect(await screen.findByTestId('x')).toBeInTheDocument();
  });
});
