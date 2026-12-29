// src/compositions/data-table/DataTable.tsx: a Table built from rows and columns. Below 640px each row stacks,
// with each cell's column name beside it, unless scroll is set
import { useId } from 'react';
import {
  Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow, TableScroll, type TableProps,
} from '../../base/table';
import { childId } from '../../core';

/** The row's fields that React can show as they are */
type ShowableKey<Row> = { [K in keyof Row]: Row[K] extends React.ReactNode ? K : never }[keyof Row] & string;

/** The row's fields that can name it: a string or a number */
type IdKey<Row> = { [K in keyof Row]: Row[K] extends string | number ? K : never }[keyof Row] & string;

type ColumnBase = {
  /** Plain text. Also the label beside each cell when the rows stack */
  header: string;
  /** Makes this column's cells headers for their row, such as a name */
  rowHeader?: boolean;
};

export type DataTableColumn<Row> = ColumnBase &
  (
    | {
        /** A field of the row to show. Any other key needs a `cell` */
        key: ShowableKey<Row>;
        cell?: (row: Row) => React.ReactNode;
      }
    | {
        /** The column's own name, when `cell` draws it */
        key: string;
        cell: (row: Row) => React.ReactNode;
      }
  );

export type DataTableProps<Row> = Omit<TableProps, 'children'> & {
  /** Names the table. With `scroll`, it names the scrolling area too */
  caption: string;
  rows: readonly Row[];
  columns: readonly DataTableColumn<Row>[];
  /** The field that tells rows apart, such as `id`. Without it, rows are told apart by position */
  rowKey?: IdKey<Row>;
  /** Scrolls sideways when it doesn't fit, rather than stacking its rows on phones */
  scroll?: boolean;
};

/**
 * The test ID goes on the Table, whether or not it scrolls, and each row's is `<testId>__row-<rowKey>`.
 * With `scroll`, the scrolling area is `<testId>__scroll`. Footers and merged cells need the Table parts
 */
export const DataTable = <Row,>({
  caption, rows, columns, rowKey, scroll, id, testId, ...rest
}: DataTableProps<Row>) => {
  const autoId = useId();
  const captionId = `${id ?? autoId}-caption`;
  const table = (
    <Table id={id} testId={testId} {...rest}>
      <TableCaption id={captionId}>{caption}</TableCaption>
      <TableHead>
        <TableRow>
          {columns.map((column) => <TableHeader key={column.key} scope="col">{column.header}</TableHeader>)}
        </TableRow>
      </TableHead>
      <TableBody>
        {rows.map((row, index) => {
          const key = rowKey ? String(row[rowKey]) : String(index);
          return (
            <TableRow key={key} testId={childId(testId, `row-${key}`)}>
              {columns.map((column) => {
                // ShowableKey makes this a ReactNode, unless the column has a cell
                const content = column.cell ? column.cell(row) : (row[column.key as keyof Row] as React.ReactNode);
                return column.rowHeader
                  ? <TableHeader key={column.key} scope="row">{content}</TableHeader>
                  : <TableCell key={column.key} label={column.header}>{content}</TableCell>;
              })}
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
  if (!scroll) {
    return table;
  }
  return <TableScroll aria-labelledby={captionId} testId={childId(testId, 'scroll')}>{table}</TableScroll>;
};
