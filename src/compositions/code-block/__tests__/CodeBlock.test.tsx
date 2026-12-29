import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { axe } from 'vitest-axe';
import { Button } from '../../../base/button';
import { Icon } from '../../../base/icon';
import { CodeBlock } from '../CodeBlock';

const source = 'const a = 1;\nconst b = 2;\nconst c = 3;';

describe('CodeBlock', () => {
  it.each([
    ['without a newline at the end', source, '1\n2\n3'],
    ['with one newline at the end', `${source}\n`, '1\n2\n3'],
    ['with a blank last line', `${source}\n\n`, '1\n2\n3\n4'],
    ['with Windows line endings', 'a\r\nb\r\n', '1\n2'],
    ['when empty', '', '1'],
  ])('should number each line %s', async (_, code, numbers) => {
    render(<CodeBlock code={code} lineNumbers testId="x" />);
    expect((await screen.findByTestId('x__lines')).textContent).toBe(numbers);
  });

  it('should hide the line numbers from screen readers', async () => {
    render(<CodeBlock code={source} lineNumbers testId="x" />);
    expect(await screen.findByTestId('x__lines')).toHaveAttribute('aria-hidden', 'true');
  });

  it('should leave out line numbers unless asked', async () => {
    render(<CodeBlock code={source} testId="x" />);
    await screen.findByTestId('x__code');
    expect(screen.queryByTestId('x__lines')).toBeNull();
  });

  it('should show code, or children in its place', async () => {
    const { rerender } = render(<CodeBlock code={source} testId="x" />);
    expect((await screen.findByTestId('x__code')).textContent).toBe(source);
    rerender(<CodeBlock code={source} testId="x"><span>colored</span></CodeBlock>);
    expect((await screen.findByTestId('x__code')).textContent).toBe('colored');
  });

  it('should be a region named after its title', async () => {
    render(<CodeBlock code={source} title="Button.tsx" testId="x" />);
    const region = await screen.findByRole('region', { name: 'Button.tsx' });
    expect(region).toBe(await screen.findByTestId('x'));
    expect(await screen.findByTestId('x__title')).toHaveTextContent('Button.tsx');
  });

  it('should be named by the text of a title with an icon', async () => {
    render(<CodeBlock code={source} title={<><Icon type="file" testId="icon" /> Button.tsx</>} testId="x" />);
    await screen.findByRole('region', { name: 'Button.tsx' });
    expect(await within(await screen.findByTestId('x__title')).findByTestId('icon')).toBeInTheDocument();
  });

  it('should have no role or header without a title or actions', async () => {
    render(<CodeBlock code={source} testId="x" />);
    await screen.findByTestId('x__code');
    expect(screen.queryByRole('region')).toBeNull();
    expect(screen.queryByTestId('x__header')).toBeNull();
  });

  it('should show actions in the header, without a title', async () => {
    render(<CodeBlock code={source} actions={<Button size="sm" testId="copy">Copy</Button>} testId="x" />);
    const header = within(await screen.findByTestId('x__header'));
    expect(await header.findByTestId('copy')).toBe(await screen.findByRole('button', { name: 'Copy' }));
    expect(screen.queryByRole('region')).toBeNull();
  });

  it('should render no data-testid without a testId', async () => {
    const { container } = render(<CodeBlock code={source} title="Button.tsx" lineNumbers />);
    await screen.findByRole('region');
    expect(container.querySelector('[data-testid]')).toBeNull();
  });

  it('should render with every part', async () => {
    render(
      <CodeBlock code={source} title="Button.tsx" lineNumbers actions={<Button size="sm">Copy</Button>} id="code" testId="x" />,
    );
    expect(await screen.findByTestId('x')).toMatchSnapshot();
  });

  it('should have no axe violations with every part', async () => {
    const { container } = render(
      <CodeBlock code={source} title="Button.tsx" lineNumbers actions={<Button size="sm">Copy</Button>} />,
    );
    await screen.findByRole('region', { name: 'Button.tsx' });
    expect(await axe(container)).toHaveNoViolations();
  });
});
