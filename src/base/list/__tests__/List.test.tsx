import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { axe } from 'vitest-axe';
import { itHonorsTheBaseContract } from '../../../../test-utils/base-contract';
import { List, ListItem, type ListGap, type ListVariant } from '../List';

const variants: ListVariant[] = ['bullet', 'number', 'plain'];
const gaps: ListGap[] = ['none', 'xs', 'sm', 'md', 'lg', 'xl', '2xl'];

const InList = ({ children }: { children: React.ReactNode }) => <ul>{children}</ul>;

itHonorsTheBaseContract('List', List, 'ul', { children: <li>One</li> });
itHonorsTheBaseContract('ListItem', ListItem, 'li', { children: 'One' }, InList);

describe('List', () => {
  it.each([
    ['bullet', 'ul'],
    ['plain', 'ul'],
    ['number', 'ol'],
  ] as const)('should render a %s list as %s', async (variant, tag) => {
    render(<List variant={variant} testId="x"><ListItem>One</ListItem></List>);
    expect((await screen.findByTestId('x')).tagName.toLowerCase()).toBe(tag);
  });

  it('should say a plain list is a list, and leave the others to the browser', async () => {
    render(
      <>
        <List variant="plain" testId="plain"><ListItem>One</ListItem></List>
        <List testId="bullet"><ListItem>One</ListItem></List>
      </>,
    );
    expect(await screen.findByTestId('plain')).toHaveAttribute('role', 'list');
    expect(await screen.findByTestId('bullet')).not.toHaveAttribute('role');
  });

  it('should pass start to a numbered list', async () => {
    render(<List variant="number" start={3} testId="x"><ListItem>Three</ListItem></List>);
    expect(await screen.findByTestId('x')).toHaveAttribute('start', '3');
  });

  it.each(variants)('should render the %s variant', async (variant) => {
    render(<List variant={variant} testId="x"><ListItem>One</ListItem></List>);
    expect(await screen.findByTestId('x')).toMatchSnapshot();
  });

  it.each(gaps)('should render the %s gap', async (gap) => {
    render(<List gap={gap} testId="x"><ListItem>One</ListItem></List>);
    expect(await screen.findByTestId('x')).toMatchSnapshot();
  });

  it.each(variants)('should have no axe violations as a %s list', async (variant) => {
    const { container } = render(<List variant={variant}><ListItem>One</ListItem><ListItem>Two</ListItem></List>);
    await screen.findByRole('list');
    expect(await axe(container)).toHaveNoViolations();
  });
});
