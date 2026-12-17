// src/base/table/Table.tsx: a table's parts. Below 640px each row stacks, unless the Table is in a TableScroll.
// Each part but TableCaption states its role, because a browser can stop treating a table as one when its
// display changes. axe rejects the role on a caption
import { cn, dataIds, type AccessibleName, type BaseProps } from '../../core';

export type TableProps = React.ComponentProps<'table'> & BaseProps;

export const Table = ({ className, testId, trackingId, ...rest }: TableProps) => (
  <table
    role="table"
    className={cn('w-full text-start text-sm not-in-data-table-scroll:max-sm:block', className)}
    {...dataIds({ testId, trackingId })}
    {...rest}
  />
);

export type TableScrollProps = Omit<React.ComponentProps<'div'>, keyof AccessibleName> & AccessibleName & BaseProps;

/**
 * Wraps a Table that shouldn't stack. It scrolls sideways when the table doesn't fit, on any screen.
 * Name it after the table, with `aria-labelledby` and the id of its TableCaption
 */
export const TableScroll = ({ className, testId, trackingId, ...rest }: TableScrollProps) => (
  <div
    data-table-scroll=""
    role="region"
    // Safari's keyboard users can't reach a scrolling area without it
    tabIndex={0}
    className={cn(
      'overflow-x-auto outline-ring focus-visible:outline-2 focus-visible:outline-offset-2',
      className,
    )}
    {...dataIds({ testId, trackingId })}
    {...rest}
  />
);

export type TableCaptionProps = React.ComponentProps<'caption'> & BaseProps;

export const TableCaption = ({ className, testId, trackingId, ...rest }: TableCaptionProps) => (
  <caption
    className={cn(
      'px-3 py-2 text-start font-medium text-secondary not-in-data-table-scroll:max-sm:block',
      className,
    )}
    {...dataIds({ testId, trackingId })}
    {...rest}
  />
);

export type TableHeadProps = React.ComponentProps<'thead'> & BaseProps;

export const TableHead = ({ className, testId, trackingId, ...rest }: TableHeadProps) => (
  <thead
    role="rowgroup"
    // Stacked cells show their own labels, but screen readers still need the column headers
    className={cn('not-in-data-table-scroll:max-sm:sr-only', className)}
    {...dataIds({ testId, trackingId })}
    {...rest}
  />
);

export type TableBodyProps = React.ComponentProps<'tbody'> & BaseProps;

export const TableBody = ({ className, testId, trackingId, ...rest }: TableBodyProps) => (
  <tbody
    role="rowgroup"
    className={cn('not-in-data-table-scroll:max-sm:block', className)}
    {...dataIds({ testId, trackingId })}
    {...rest}
  />
);

export type TableFooterProps = React.ComponentProps<'tfoot'> & BaseProps;

export const TableFooter = ({ className, testId, trackingId, ...rest }: TableFooterProps) => (
  <tfoot
    role="rowgroup"
    className={cn('font-medium not-in-data-table-scroll:max-sm:block', className)}
    {...dataIds({ testId, trackingId })}
    {...rest}
  />
);

export type TableRowProps = React.ComponentProps<'tr'> & BaseProps;

export const TableRow = ({ className, testId, trackingId, ...rest }: TableRowProps) => (
  <tr
    role="row"
    className={cn(
      'border-b border-border not-in-data-table-scroll:max-sm:block not-in-data-table-scroll:max-sm:py-2',
      className,
    )}
    {...dataIds({ testId, trackingId })}
    {...rest}
  />
);

const cell = 'px-3 py-2 text-start align-top not-in-data-table-scroll:max-sm:py-1';

export type TableHeaderProps = React.ComponentProps<'th'> & BaseProps;

/** Names a column, or a row with `scope="row"` */
export const TableHeader = ({ scope, className, testId, trackingId, ...rest }: TableHeaderProps) => (
  <th
    scope={scope}
    role={scope === 'row' || scope === 'rowgroup' ? 'rowheader' : 'columnheader'}
    className={cn(cell, 'font-semibold not-in-data-table-scroll:max-sm:block', className)}
    {...dataIds({ testId, trackingId })}
    {...rest}
  />
);

export type TableCellProps = React.ComponentProps<'td'> &
  BaseProps & {
    /** The column's name, shown beside the value when the table stacks. Plain text, because CSS draws it */
    label?: string;
  };

export const TableCell = ({ label, className, testId, trackingId, ...rest }: TableCellProps) => (
  <td
    role="cell"
    data-label={label}
    className={cn(
      cell,
      // flow-root, so a label longer than its value still fits inside the cell
      'not-in-data-table-scroll:max-sm:flow-root not-in-data-table-scroll:max-sm:cell-label',
      className,
    )}
    {...dataIds({ testId, trackingId })}
    {...rest}
  />
);
