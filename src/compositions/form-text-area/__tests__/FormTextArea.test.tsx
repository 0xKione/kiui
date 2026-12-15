import { describe, expect, it } from 'vitest';
import { itHonorsTheFieldContract } from '../../../../test-utils/field-contract';
import { FormTextArea, type FormTextAreaProps } from '../FormTextArea';

itHonorsTheFieldContract('FormTextArea', FormTextArea, 'textarea');

describe('FormTextArea', () => {
  it('should reject state', () => {
    // @ts-expect-error: error sets it
    const props: FormTextAreaProps = { label: 'Field', state: 'invalid' };
    expect(props).toBeDefined();
  });
});
