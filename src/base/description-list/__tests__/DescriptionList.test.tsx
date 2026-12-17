import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { axe } from 'vitest-axe';
import { itHonorsTheBaseContract } from '../../../../test-utils/base-contract';
import { Stack } from '../../stack';
import {
  DescriptionDetails, DescriptionList, DescriptionTerm, type DescriptionListDirection, type DescriptionListGap,
} from '../DescriptionList';

type WrapperProps = { children: React.ReactNode };

const directions: DescriptionListDirection[] = ['column', 'row'];
const gaps: DescriptionListGap[] = ['none', 'xs', 'sm', 'md', 'lg', 'xl', '2xl'];

const WithDetails = ({ children }: WrapperProps) => <dl>{children}<dd>2026</dd></dl>;
const WithTerm = ({ children }: WrapperProps) => <dl><dt>Year</dt>{children}</dl>;

itHonorsTheBaseContract('DescriptionList', DescriptionList, 'dl');
itHonorsTheBaseContract('DescriptionTerm', DescriptionTerm, 'dt', { children: 'Year' }, WithDetails);
itHonorsTheBaseContract('DescriptionDetails', DescriptionDetails, 'dd', { children: '2026' }, WithTerm);

describe('DescriptionList', () => {
  it.each(directions)('should render the %s direction', async (direction) => {
    render(<DescriptionList direction={direction} testId="x" />);
    expect(await screen.findByTestId('x')).toMatchSnapshot();
  });

  it.each(gaps)('should render the %s gap', async (gap) => {
    render(<DescriptionList gap={gap} testId="x" />);
    expect(await screen.findByTestId('x')).toMatchSnapshot();
  });

  it('should have no axe violations with each pair in a Stack', async () => {
    const { container } = render(
      <DescriptionList direction="row">
        <Stack gap="xs">
          <DescriptionTerm>Year</DescriptionTerm>
          <DescriptionDetails>2026</DescriptionDetails>
        </Stack>
      </DescriptionList>,
    );
    expect(await screen.findByRole('definition')).toHaveTextContent('2026');
    expect(await axe(container)).toHaveNoViolations();
  });
});
