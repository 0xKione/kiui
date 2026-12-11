import { cn, dataIds, type BaseProps } from '../../src/core';
import { itHonorsTheBaseContract } from '../base-contract';

// A throwaway base component built the way real ones are: native props, cn() and dataIds()
type DivProps = React.ComponentProps<'div'> & BaseProps;

function Div({ className, testId, trackingId, ...rest }: DivProps) {
  return <div className={cn('p-2', className)} {...dataIds({ testId, trackingId })} {...rest} />;
}

// role="group" because axe rejects aria-label on an element with no role
itHonorsTheBaseContract('Div', Div, 'div', { role: 'group' });
