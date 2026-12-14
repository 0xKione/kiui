// Imports KiUI the way an app does. check:consumer typechecks and builds this against the packed tarball
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Box, type BoxPadding } from '@kiui/box';
import { Button, type ButtonColor, type ButtonVariant } from '@kiui/button';
import { ButtonGroup, type ButtonGroupGap } from '@kiui/button-group';
import { Card, type CardPadding } from '@kiui/card';
import { ClickableText, type ClickableTextSize } from '@kiui/clickable-text';
import { Icon, type IconColor, type IconType } from '@kiui/icon';
import { Label, type LabelSize } from '@kiui/label';
import { Link, type LinkVariant } from '@kiui/link';
import { Stack, type StackGap } from '@kiui/stack';
import { Tag, type TagColor } from '@kiui/tag';
import { Text, type TextSize } from '@kiui/text';
import { observeTracking, type TrackEvent } from '@kiui/tracking';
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

const logEvent = (event: TrackEvent) => console.log(event);
observeTracking(document, logEvent);

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Button variant={variant} color={buttonColor} testId="btn-brand" trackingId="consumer.button.brand">
      Save
    </Button>
    <Link href="/pricing" variant={linkVariant}>Pricing</Link>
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
  </StrictMode>,
);
