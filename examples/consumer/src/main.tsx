// Imports KiUI the way an app does. check:consumer typechecks and builds this against the packed tarball
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Box, type BoxPadding } from '@kiui/box';
import { Button, type ButtonColor, type ButtonVariant } from '@kiui/button';
import { ButtonGroup, type ButtonGroupGap } from '@kiui/button-group';
import { Card, type CardPadding } from '@kiui/card';
import { ClickableText, type ClickableTextSize } from '@kiui/clickable-text';
import { Input, type InputState } from '@kiui/input';
import { TextArea, type TextAreaResize } from '@kiui/text-area';
import { Select, type SelectSize } from '@kiui/select';
import { Checkbox, type CheckboxSize } from '@kiui/checkbox';
import { Form, type FormProps } from '@kiui/form';
import { FormField, type FormFieldControlProps } from '@kiui/form-field';
import { FormInput, type FormInputProps } from '@kiui/form-input';
import { FormTextArea, type FormTextAreaProps } from '@kiui/form-text-area';
import { FormSelect, type FormSelectProps } from '@kiui/form-select';
import { FormCheckbox, type FormCheckboxProps } from '@kiui/form-checkbox';
import { Icon, type IconColor, type IconType } from '@kiui/icon';
import { Label, type LabelSize } from '@kiui/label';
import { Link, type LinkVariant } from '@kiui/link';
import { Stack, type StackGap } from '@kiui/stack';
import { Tag, type TagColor } from '@kiui/tag';
import { Text, type TextSize } from '@kiui/text';
import { announce, observeTracking, type TrackAction, type TrackEvent } from '@kiui/tracking';
import {
  Box as GroupBox,
  Button as GroupButton,
  Icon as GroupIcon,
  Label as GroupLabel,
  Link as GroupLink,
  Stack as GroupStack,
  Tag as GroupTag,
  Text as GroupText,
} from '@kiui/base';
import {
  ButtonGroup as GroupButtonGroup,
  Card as GroupCard,
  ClickableText as GroupClickableText,
} from '@kiui/compositions';
import {
  Checkbox as GroupCheckbox,
  Form as GroupForm,
  FormCheckbox as GroupFormCheckbox,
  FormField as GroupFormField,
  FormInput as GroupFormInput,
  FormSelect as GroupFormSelect,
  FormTextArea as GroupFormTextArea,
  Input as GroupInput,
  Select as GroupSelect,
  TextArea as GroupTextArea,
  Label as FormsLabel,
} from '@kiui/forms';
import './index.css';

const variant: ButtonVariant = 'solid';
const buttonColor: ButtonColor = 'brand-primary';
const linkVariant: LinkVariant = 'standalone';
const textSize: TextSize = 'caption';
const labelSize: LabelSize = 'caption';
const padding: BoxPadding = 'md';
const gap: StackGap = 'sm';
const iconType: IconType = 'check';
const iconColor: IconColor = 'confirm';
const tagColor: TagColor = 'confirm';
const clickableTextSize: ClickableTextSize = 'caption';
const buttonGroupGap: ButtonGroupGap = 'sm';
const cardPadding: CardPadding = 'lg';
const inputState: InputState = 'invalid';
const textAreaResize: TextAreaResize = 'none';
const selectSize: SelectSize = 'sm';
const checkboxSize: CheckboxSize = 'lg';
const clearOnSubmit: FormProps['clearOnSubmit'] = true;
const email: FormInputProps = { label: 'Email', name: 'email', type: 'email', error: 'Enter your email' };
const bio: FormTextAreaProps = { label: 'Bio', name: 'bio', rows: 4 };
const plan: FormSelectProps = { label: 'Plan', name: 'plan', hint: 'You can change it later' };
const terms: FormCheckboxProps = { label: <a href="/terms">Terms</a>, name: 'terms', required: true };
const volume = ({ id, 'aria-describedby': describedBy }: FormFieldControlProps) => (
  <input type="range" id={id} aria-describedby={describedBy} />
);

const logEvent = (event: TrackEvent) => console.log(event);
observeTracking(document, logEvent);
const openAction: TrackAction = 'open';
const announceOpen = (event: React.MouseEvent<HTMLElement>) => announce(event.currentTarget, openAction);

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Button variant={variant} color={buttonColor} testId="btn-brand" trackingId="consumer.button.brand">
      Save
    </Button>
    <Link href="/pricing" variant={linkVariant}>Pricing</Link>
    <div role="button" tabIndex={0} data-track-id="consumer.menu" onClick={announceOpen}>Menu</div>
    <Text level={1}>KiUI consumer check</Text>
    <Text size={textSize}>Per-component imports</Text>
    <Label htmlFor="email" size={labelSize} required>Email</Label>
    <Box padding={padding}>Box</Box>
    <Stack gap={gap}>Stack</Stack>
    <Icon type={iconType} color={iconColor} />
    <Tag color={tagColor}>Active</Tag>
    <ClickableText size={clickableTextSize}>Need help?</ClickableText>
    <ButtonGroup aria-label="Plan actions" gap={buttonGroupGap}>
      <Button variant="ghost" size="md">Cancel</Button>
      <Button>Save</Button>
    </ButtonGroup>
    <Card title="Plan" description="Billed monthly" padding={cardPadding} testId="plan">Card</Card>

    <Form clearOnSubmit={clearOnSubmit} aria-label="Sign up">
      <Input aria-label="Search" state={inputState} />
      <TextArea aria-label="Notes" resize={textAreaResize} />
      <Select aria-label="Sort" size={selectSize}><option>Newest</option></Select>
      <Checkbox aria-label="All" size={checkboxSize} />
      <FormInput {...email} />
      <FormTextArea {...bio} />
      <FormSelect {...plan}><option value="free">Free</option></FormSelect>
      <FormCheckbox {...terms} />
      <FormField label="Volume">{volume}</FormField>
    </Form>

    <GroupStack direction="row">
      <GroupButton variant="outline" color="primary">Cancel</GroupButton>
      <GroupLink href="/" variant="ghost">Home</GroupLink>
      <GroupText>Group imports</GroupText>
      <GroupLabel>Label</GroupLabel>
      <GroupBox>Box</GroupBox>
      <GroupIcon type="info" />
      <GroupTag>React</GroupTag>
    </GroupStack>
    <GroupCard title="Group imports">
      <GroupButtonGroup aria-label="Group actions">
        <GroupClickableText>Help</GroupClickableText>
      </GroupButtonGroup>
    </GroupCard>
    <GroupForm aria-label="Group form">
      <FormsLabel htmlFor="group-input">Name</FormsLabel>
      <GroupInput id="group-input" />
      <GroupTextArea aria-label="Notes" />
      <GroupSelect aria-label="Sort"><option>Newest</option></GroupSelect>
      <GroupCheckbox aria-label="All" />
      <GroupFormInput label="Email" />
      <GroupFormTextArea label="Bio" />
      <GroupFormSelect label="Plan"><option>Free</option></GroupFormSelect>
      <GroupFormCheckbox label="Terms" />
      <GroupFormField label="Volume">{volume}</GroupFormField>
    </GroupForm>
  </StrictMode>,
);
