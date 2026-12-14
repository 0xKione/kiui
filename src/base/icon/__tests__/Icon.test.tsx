import { render, screen } from '@testing-library/react';
import { LuRocket } from 'react-icons/lu';
import { describe, expect, it } from 'vitest';
import { axe } from 'vitest-axe';
import { itHonorsTheBaseContract } from '../../../../test-utils/base-contract';
import { Button } from '../../button';
import { Icon, icons, type IconColor, type IconSize, type IconType } from '../Icon';

const types = Object.keys(icons) as IconType[];
const colors: IconColor[] = [
  'default', 'primary', 'secondary', 'tertiary', 'brand-primary', 'brand-secondary', 'brand-tertiary', 'brand-accent', 'link',
  'confirm', 'warning', 'danger',
];
const sizes: IconSize[] = ['sm', 'md', 'lg'];

itHonorsTheBaseContract('Icon', Icon, 'svg', { type: 'check' });
itHonorsTheBaseContract('Icon with a react-icons icon', Icon, 'svg', { icon: LuRocket });

describe('Icon', () => {
  it.each(types)('should render the %s icon', async (type) => {
    render(<Icon type={type} testId="x" />);
    expect(await screen.findByTestId('x')).toMatchSnapshot();
  });

  it.each(colors)('should render the %s color', async (color) => {
    render(<Icon type="check" color={color} testId="x" />);
    expect(await screen.findByTestId('x')).toMatchSnapshot();
  });

  it.each(sizes)('should render the %s size', async (size) => {
    render(<Icon type="check" size={size} testId="x" />);
    expect(await screen.findByTestId('x')).toMatchSnapshot();
  });

  it('should render any react-icons icon passed as icon', async () => {
    render(<Icon icon={LuRocket} color="danger" size="lg" testId="x" />);
    expect(await screen.findByTestId('x')).toMatchSnapshot();
  });

  it('should be hidden from screen readers when it has no name', async () => {
    render(
      <Button>
        <Icon type="trash" testId="x" /> Delete
      </Button>,
    );
    expect(await screen.findByTestId('x')).toHaveAttribute('aria-hidden', 'true');
    expect(await screen.findByRole('button', { name: 'Delete' })).toBeInTheDocument();
    expect(screen.queryByRole('img')).toBeNull();
  });

  it('should be an image named by aria-label', async () => {
    render(<Icon type="warning" aria-label="Warning" />);
    expect(await screen.findByRole('img', { name: 'Warning' })).not.toHaveAttribute('aria-hidden');
  });

  it('should be an image named by title, with no axe violations', async () => {
    const { container } = render(<Icon type="warning" title="Warning" />);
    expect(await screen.findByRole('img', { name: 'Warning' })).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });

  it('should be an image named by aria-labelledby', async () => {
    render(
      <>
        <span id="status">Payment failed</span>
        <Icon type="error" aria-labelledby="status" />
      </>,
    );
    expect(await screen.findByRole('img', { name: 'Payment failed' })).toBeInTheDocument();
  });

  it('should reject type together with icon', async () => {
    // @ts-expect-error: an icon is either built in or passed in
    render(<Icon type="check" icon={LuRocket} testId="x" />);
    expect(await screen.findByTestId('x')).toBeInTheDocument();
  });

  it('should reject a type that is not built in', async () => {
    // @ts-expect-error: rocket is not a built-in icon
    const element = <Icon type="rocket" />;
    expect(element.props.type).toBe('rocket');
  });

  it('should reject a missing type and icon', async () => {
    // @ts-expect-error: there is nothing to render
    const element = <Icon color="danger" />;
    expect(element.props.type).toBeUndefined();
  });
});
