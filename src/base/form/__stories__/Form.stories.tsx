import type { Meta, StoryObj } from '@storybook/react-vite';
import { useActionState } from 'react';
import { Button } from '../../button';
import { Input } from '../../input';
import { Label } from '../../label';
import { Stack } from '../../stack';
import { Text } from '../../text';
import { Form } from '../Form';

type State = { message: string; saved?: boolean };

// Any name except "taken" saves
const save = async (_previous: State, formData: FormData): Promise<State> => {
  const name = formData.get('name') as string;
  return name === 'taken' ? { message: 'That name is taken' } : { message: `Saved ${name}`, saved: true };
};

const ProjectForm = ({ clear }: { clear: 'never' | 'on success' | 'always' }) => {
  const [state, action, isPending] = useActionState(save, { message: 'Type "taken" to get an error' });
  return (
    <Form action={action} clearOnSubmit={clear === 'on success' ? state.saved : clear === 'always'}>
      <Stack>
        <Stack gap="xs">
          <Label htmlFor="name">Project name</Label>
          <Input id="name" name="name" required />
        </Stack>
        <Stack direction="row" gap="sm">
          <Button type="submit" disabled={isPending}>Save</Button>
          <Button type="reset" variant="outline" color="primary" disabled={isPending}>Clear</Button>
        </Stack>
        <Text size="caption" color="secondary" role="status">{state.message}</Text>
      </Stack>
    </Form>
  );
};

const meta = {
  title: 'Base/Form',
  component: Form,
  parameters: { controls: { disable: true } },
  decorators: [(Story) => <div className="w-80"><Story /></div>],
} satisfies Meta<typeof Form>;

export default meta;
type Story = StoryObj<typeof meta>;

// The default: the name stays after an error and after a success
export const KeepsValues: Story = { name: 'Keeps values', render: () => <ProjectForm clear="never" /> };

// clearOnSubmit={state.saved}: only a saved name is cleared
export const ClearsOnSuccess: Story = { name: 'Clears on success', render: () => <ProjectForm clear="on success" /> };

// clearOnSubmit: even "taken" is cleared, as React does on its own
export const AlwaysClears: Story = { name: 'Always clears', render: () => <ProjectForm clear="always" /> };
