import type { Meta, StoryObj } from '@storybook/react-vite';
import { Tag } from '../../tag';
import {
  Table, TableBody, TableCaption, TableCell, TableFooter, TableHead, TableHeader, TableRow, TableScroll,
} from '../Table';

const meta = {
  title: 'Base/Table',
  component: Table,
  subcomponents: { TableScroll, TableCaption, TableHead, TableBody, TableFooter, TableRow, TableHeader, TableCell },
  parameters: { controls: { disable: true } },
} satisfies Meta<typeof Table>;

export default meta;
type Story = StoryObj<typeof meta>;

// Below 640px each row stacks, with its labels beside the values
export const Stacked: Story = {
  render: () => (
    <Table>
      <TableCaption>Ways to build a dialog</TableCaption>
      <TableHead>
        <TableRow>
          <TableHeader scope="col">Option</TableHeader>
          <TableHeader scope="col">Size</TableHeader>
          <TableHeader scope="col">Status</TableHeader>
        </TableRow>
      </TableHead>
      <TableBody>
        <TableRow>
          <TableHeader scope="row">Native dialog</TableHeader>
          <TableCell label="Size">0 kB</TableCell>
          <TableCell label="Status"><Tag size="sm" color="confirm">Chosen</Tag></TableCell>
        </TableRow>
        <TableRow>
          <TableHeader scope="row">A library</TableHeader>
          <TableCell label="Size">9 kB, plus a dependency to keep up to date in every release</TableCell>
          <TableCell label="Status"><Tag size="sm" color="secondary">Rejected</Tag></TableCell>
        </TableRow>
      </TableBody>
      <TableFooter>
        <TableRow>
          <TableHeader scope="row">Saved</TableHeader>
          <TableCell label="Size">9 kB</TableCell>
          <TableCell label="A label longer than its value">Yes</TableCell>
        </TableRow>
      </TableFooter>
    </Table>
  ),
};

const long = 'This one needs a much longer explanation than the others, because it covers browser support, focus handling, what happens on phones, and why the alternatives were turned down. ';

// The long cell gets most of the width, and the others only what they need
export const Scroll: Story = {
  render: () => (
    <TableScroll aria-labelledby="notes">
      <Table>
        <TableCaption id="notes">Notes</TableCaption>
        <TableHead>
          <TableRow>
            <TableHeader scope="col">Option</TableHeader>
            <TableHeader scope="col">Size</TableHeader>
            <TableHeader scope="col">Notes</TableHeader>
            <TableHeader scope="col">Ready</TableHeader>
          </TableRow>
        </TableHead>
        <TableBody>
          <TableRow>
            <TableHeader scope="row">Dialog</TableHeader>
            <TableCell>0 kB</TableCell>
            <TableCell>{long.repeat(2)}</TableCell>
            <TableCell>Yes</TableCell>
          </TableRow>
          <TableRow>
            <TableHeader scope="row">Menu</TableHeader>
            <TableCell>2 kB</TableCell>
            <TableCell>Short</TableCell>
            <TableCell>No</TableCell>
          </TableRow>
        </TableBody>
      </Table>
    </TableScroll>
  ),
};

const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

// Too wide for most screens. Tab to it, then scroll with the arrow keys
export const ScrollWide: Story = {
  name: 'Scroll, with many columns',
  render: () => (
    <TableScroll aria-label="Visits by month">
      <Table>
        <TableHead>
          <TableRow>
            <TableHeader scope="col">Page</TableHeader>
            {months.map((month) => <TableHeader key={month} scope="col">{month}</TableHeader>)}
          </TableRow>
        </TableHead>
        <TableBody>
          <TableRow>
            <TableHeader scope="row">Home</TableHeader>
            {months.map((month, index) => <TableCell key={month}>{(index + 3) * 1041}</TableCell>)}
          </TableRow>
        </TableBody>
      </Table>
    </TableScroll>
  ),
};
