import { describe, expect, it } from 'vitest';
import { itHonorsTheFieldContract } from '../../../../test-utils/field-contract';
import { FormInput, type FormInputProps } from '../FormInput';

itHonorsTheFieldContract('FormInput', FormInput, 'input');

describe('FormInput', () => {
  it('should reject state', () => {
    // @ts-expect-error: error sets it
    const props: FormInputProps = { label: 'Field', state: 'invalid' };
    expect(props).toBeDefined();
  });
});
