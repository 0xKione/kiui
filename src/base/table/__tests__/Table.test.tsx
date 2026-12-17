import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { axe } from 'vitest-axe';
import { itHonorsTheBaseContract } from '../../../../test-utils/base-contract';
import {
  Table, TableBody, TableCaption, TableCell, TableFooter, TableHead, TableHeader, TableRow, TableScroll,
} from '../Table';

type WrapperProps = { children: React.ReactNode };

const InTable = ({ children }: WrapperProps) => <table>{children}</table>;
const InBody = ({ children }: WrapperProps) => <table><tbody>{children}</tbody></table>;
const InRow = ({ children }: WrapperProps) => <table><tbody><tr>{children}</tr></tbody></table>;

const body = <tbody><tr><td>0 kB</td></tr></tbody>;
const row = <tr><td>0 kB</td></tr>;

itHonorsTheBaseContract('Table', Table, 'table', { children: body });
itHonorsTheBaseContract('TableScroll', TableScroll, 'div', { children: 'A table' });
itHonorsTheBaseContract('TableCaption', TableCaption, 'caption', { children: 'Sizes' }, InTable);
itHonorsTheBaseContract('TableHead', TableHead, 'thead', { children: row }, InTable);
itHonorsTheBaseContract('TableBody', TableBody, 'tbody', { children: row }, InTable);
itHonorsTheBaseContract('TableFooter', TableFooter, 'tfoot', { children: row }, InTable);
itHonorsTheBaseContract('TableRow', TableRow, 'tr', { children: <td>0 kB</td> }, InBody);
itHonorsTheBaseContract('TableHeader', TableHeader, 'th', { children: 'Size' }, InRow);
itHonorsTheBaseContract('TableCell', TableCell, 'td', { children: '0 kB' }, InRow);

const Sizes = () => (
  <Table>
    <TableCaption id="sizes">Bundle sizes</TableCaption>
    <TableHead>
      <TableRow>
        <TableHeader scope="col">Option</TableHeader>
        <TableHeader scope="col">Size</TableHeader>
      </TableRow>
    </TableHead>
    <TableBody>
      <TableRow>
        <TableHeader scope="row">Native dialog</TableHeader>
        <TableCell label="Size">0 kB</TableCell>
      </TableRow>
    </TableBody>
    <TableFooter>
      <TableRow>
        <TableHeader scope="row">Total</TableHeader>
        <TableCell>4 kB</TableCell>
      </TableRow>
    </TableFooter>
  </Table>
);

describe('Table', () => {
  it('should name its columns and rows', async () => {
    render(<Sizes />);
    expect(await screen.findByRole('table', { name: 'Bundle sizes' })).toBeInTheDocument();
    expect(await screen.findByRole('columnheader', { name: 'Size' })).toHaveAttribute('scope', 'col');
    expect(await screen.findByRole('rowheader', { name: 'Native dialog' })).toHaveAttribute('scope', 'row');
  });

  // Its display changes when it stacks, and browsers can then drop the roles that HTML gives it
  it('should state the role of every part', async () => {
    const { container } = render(<Sizes />);
    await screen.findByRole('table');
    const roles = [...container.querySelectorAll('table, thead, tbody, tfoot, tr, th, td')].map((el) => el.getAttribute('role'));
    expect(roles).toEqual([
      'table',
      'rowgroup', 'row', 'columnheader', 'columnheader',
      'rowgroup', 'row', 'rowheader', 'cell',
      'rowgroup', 'row', 'rowheader', 'cell',
    ]);
  });

  it('should keep the label of a cell for when the table stacks', async () => {
    render(<Sizes />);
    expect(await screen.findByRole('cell', { name: '0 kB' })).toHaveAttribute('data-label', 'Size');
    expect(await screen.findByRole('cell', { name: '4 kB' })).not.toHaveAttribute('data-label');
  });

  it('should have no axe violations', async () => {
    const { container } = render(<Sizes />);
    await screen.findByRole('table');
    expect(await axe(container)).toHaveNoViolations();
  });
});

describe('TableScroll', () => {
  it('should be a region named by the caption, and reachable by keyboard', async () => {
    const { container } = render(<TableScroll aria-labelledby="sizes"><Sizes /></TableScroll>);
    await userEvent.tab();
    expect(await screen.findByRole('region', { name: 'Bundle sizes' })).toHaveFocus();
    expect(await axe(container)).toHaveNoViolations();
  });

  it('should reject a missing name', async () => {
    // @ts-expect-error: aria-label or aria-labelledby is required
    render(<TableScroll testId="x">A table</TableScroll>);
    expect(await screen.findByTestId('x')).toBeInTheDocument();
  });
});
