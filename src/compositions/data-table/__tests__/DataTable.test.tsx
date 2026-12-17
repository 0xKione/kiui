import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { axe } from 'vitest-axe';
import { Tag } from '../../../base/tag';
import { DataTable, type DataTableColumn } from '../DataTable';

type Option = { id: string; name: string; size: number; status: 'Done' | 'Planned'; added: Date };

const rows: Option[] = [
  { id: 'dialog', name: 'Native dialog', size: 0, status: 'Done', added: new Date('2026-01-01') },
  { id: 'radix', name: 'Radix', size: 12, status: 'Planned', added: new Date('2026-02-01') },
];

const columns: DataTableColumn<Option>[] = [
  { key: 'name', header: 'Option', rowHeader: true },
  { key: 'size', header: 'Size (kB)' },
  { key: 'status', header: 'Status', cell: (row) => <Tag>{row.status}</Tag> },
];

describe('DataTable', () => {
  it('should be a table named by its caption, with a header per column', async () => {
    render(<DataTable caption="Tradeoffs" rows={rows} columns={columns} />);
    const table = await screen.findByRole('table', { name: 'Tradeoffs' });
    const headers = within(table).getAllByRole('columnheader');
    expect(headers.map((header) => header.textContent)).toEqual(['Option', 'Size (kB)', 'Status']);
  });

  it('should make rowHeader cells headers for their row', async () => {
    render(<DataTable caption="Tradeoffs" rows={rows} columns={columns} />);
    expect(await screen.findByRole('rowheader', { name: 'Radix' })).toBeInTheDocument();
    expect(await screen.findByRole('row', { name: /Radix/ })).toBeInTheDocument();
  });

  it("should show a field as it is, and a column's cell when it has one", async () => {
    render(<DataTable caption="Tradeoffs" rows={rows} columns={columns} testId="x" />);
    const row = within(await screen.findByTestId('x__row-0'));
    const cells = row.getAllByRole('cell');
    expect(cells[0]).toHaveTextContent('0');
    expect(cells[1]).toHaveTextContent('Done');
  });

  it("should label each cell with its column's header, for stacked rows", async () => {
    render(<DataTable caption="Tradeoffs" rows={rows} columns={columns} testId="x" />);
    const cells = within(await screen.findByTestId('x__row-1')).getAllByRole('cell');
    expect(cells.map((cell) => cell.getAttribute('data-label'))).toEqual(['Size (kB)', 'Status']);
  });

  it('should put its testId on the table, and name rows by rowKey', async () => {
    render(<DataTable caption="Tradeoffs" rows={rows} columns={columns} rowKey="id" testId="x" trackingId="options" />);
    const table = await screen.findByRole('table', { name: 'Tradeoffs' });
    expect(table).toBe(await screen.findByTestId('x'));
    expect(table).toHaveAttribute('data-track-id', 'options');
    expect(await screen.findByTestId('x__row-radix')).toHaveTextContent('Radix');
    expect(screen.queryByTestId('x__scroll')).toBeNull();
  });

  it('should keep each row its test ID when the rows are sorted', async () => {
    const { rerender } = render(<DataTable caption="Tradeoffs" rows={rows} columns={columns} rowKey="id" testId="x" />);
    rerender(<DataTable caption="Tradeoffs" rows={[...rows].reverse()} columns={columns} rowKey="id" testId="x" />);
    expect(await screen.findByTestId('x__row-radix')).toHaveTextContent('Radix');
    expect(await screen.findByTestId('x__row-dialog')).toHaveTextContent('Native dialog');
  });

  it('should scroll in a region named by its caption, and keep its testId on the table', async () => {
    render(<DataTable caption="Tradeoffs" rows={rows} columns={columns} scroll testId="x" />);
    const region = await screen.findByRole('region', { name: 'Tradeoffs' });
    expect(region).toBe(await screen.findByTestId('x__scroll'));
    expect(await within(region).findByTestId('x')).toBe(await screen.findByRole('table', { name: 'Tradeoffs' }));
  });

  it('should render no data-testid without a testId', async () => {
    const { container } = render(<DataTable caption="Tradeoffs" rows={rows} columns={columns} scroll />);
    await screen.findByRole('table');
    expect(container.querySelector('[data-testid]')).toBeNull();
  });

  it('should render a table with no rows', async () => {
    render(<DataTable caption="Tradeoffs" rows={[]} columns={columns} />);
    const table = await screen.findByRole('table', { name: 'Tradeoffs' });
    expect(within(table).getAllByRole('row')).toHaveLength(1);
  });

  it('should render', async () => {
    render(<DataTable caption="Tradeoffs" rows={rows} columns={columns} rowKey="id" id="options" testId="x" />);
    expect(await screen.findByTestId('x')).toMatchSnapshot();
  });

  it('should reject a key that is not a field of the row', async () => {
    // @ts-expect-error: price isn't a field of Option, so it needs a cell
    render(<DataTable caption="Tradeoffs" rows={rows} columns={[{ key: 'price', header: 'Price' }]} />);
    expect(await screen.findByRole('table')).toBeInTheDocument();
  });

  it('should reject a field React cannot show, unless the column has a cell', async () => {
    // @ts-expect-error: a Date needs a cell
    const dateColumn: DataTableColumn<Option> = { key: 'added', header: 'Added' };
    const yearColumn: DataTableColumn<Option> = { key: 'added', header: 'Added', cell: (row) => row.added.getUTCFullYear() };
    render(<DataTable caption="Tradeoffs" rows={rows} columns={[yearColumn]} />);
    expect(await screen.findAllByRole('cell', { name: '2026' })).toHaveLength(2);
    expect(dateColumn.cell).toBeUndefined();
  });

  it('should reject a rowKey that is not a string or number field', async () => {
    // @ts-expect-error: a Date can't name a row
    render(<DataTable caption="Tradeoffs" rows={rows} columns={columns} rowKey="added" />);
    expect(await screen.findByRole('table')).toBeInTheDocument();
  });

  it.each([false, true])('should have no axe violations when scroll is %s', async (scroll) => {
    const { container } = render(<DataTable caption="Tradeoffs" rows={rows} columns={columns} scroll={scroll} />);
    await screen.findByRole('table');
    expect(await axe(container)).toHaveNoViolations();
  });
});
