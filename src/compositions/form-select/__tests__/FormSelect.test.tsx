import { describe, expect, it } from 'vitest';
import { itHonorsTheFieldContract } from '../../../../test-utils/field-contract';
import { FormSelect, type FormSelectProps } from '../FormSelect';

itHonorsTheFieldContract('FormSelect', FormSelect, 'select', { children: <option>Free</option> });

describe('FormSelect', () => {
  it('should reject state', () => {
    // @ts-expect-error: error sets it
    const props: FormSelectProps = { label: 'Field', state: 'invalid' };
    expect(props).toBeDefined();
  });
});
