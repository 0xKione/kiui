// Imports KiUI the way an app does. check:consumer typechecks and builds this against the packed tarball
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Box, type BoxPadding } from '@kiui/react/box';
import { Button, type ButtonColor, type ButtonVariant } from '@kiui/react/button';
import { ButtonGroup, type ButtonGroupGap } from '@kiui/react/button-group';
import { Card, type CardPadding } from '@kiui/react/card';
import { ClickableText, type ClickableTextSize } from '@kiui/react/clickable-text';
import { Input, type InputState } from '@kiui/react/input';
import { TextArea, type TextAreaResize } from '@kiui/react/text-area';
import { Select, type SelectSize } from '@kiui/react/select';
import { Checkbox, type CheckboxSize } from '@kiui/react/checkbox';
import { Form, type FormProps } from '@kiui/react/form';
import { FormField, type FormFieldControlProps } from '@kiui/react/form-field';
import { FormInput, type FormInputProps } from '@kiui/react/form-input';
import { FormTextArea, type FormTextAreaProps } from '@kiui/react/form-text-area';
import { FormSelect, type FormSelectProps } from '@kiui/react/form-select';
import { FormCheckbox, type FormCheckboxProps } from '@kiui/react/form-checkbox';
import { Icon, type IconColor, type IconType } from '@kiui/react/icon';
import { Label, type LabelSize } from '@kiui/react/label';
import { Link, type LinkVariant } from '@kiui/react/link';
import { Stack, type StackGap } from '@kiui/react/stack';
import { Tag, type TagColor } from '@kiui/react/tag';
import { Text, type TextSize } from '@kiui/react/text';
import { Grid, type GridMinChildWidth } from '@kiui/react/grid';
import { Container, type ContainerSize } from '@kiui/react/container';
import { Image, type ImageRatio } from '@kiui/react/image';
import { Meter, type MeterProps } from '@kiui/react/meter';
import { Nav } from '@kiui/react/nav';
import { List, ListItem, type ListVariant } from '@kiui/react/list';
import { Article } from '@kiui/react/article';
import { Section, type SectionProps } from '@kiui/react/section';
import { cn, type AccessibleName, type BaseProps } from '@kiui/react/core';
import { Code, Pre } from '@kiui/react/code';
import {
  Table, TableBody, TableCaption, TableCell, TableFooter, TableHead, TableHeader, TableRow, TableScroll,
  type TableCellProps,
} from '@kiui/react/table';
import {
  DescriptionDetails, DescriptionList, DescriptionTerm, type DescriptionListDirection,
} from '@kiui/react/description-list';
import { Dialog, type DialogSize } from '@kiui/react/dialog';
import { Disclosure, DisclosureSummary, type DisclosureProps } from '@kiui/react/disclosure';
import { Status } from '@kiui/react/status';
import { Menu, MenuItem, MenuLink, type MenuProps } from '@kiui/react/menu';
import {
  ModalDialogBody, ModalDialogFooter, ModalDialogHeader, ModalDialog, type ModalDialogHeaderProps,
} from '@kiui/react/modal-dialog';
import { Drawer, DrawerBody, DrawerFooter, DrawerHeader, type DrawerSide } from '@kiui/react/drawer';
import { CopyButton, type CopyButtonProps } from '@kiui/react/copy-button';
import { NavList, NavListGroup, NavListLink } from '@kiui/react/nav-list';
import { NavTab, NavTabs, type NavTabProps } from '@kiui/react/nav-tabs';
import { CodeBlock, type CodeBlockProps } from '@kiui/react/code-block';
import { DataTable, type DataTableColumn } from '@kiui/react/data-table';
import { Gallery, type GalleryImage } from '@kiui/react/gallery';
import { VisuallyHidden } from '@kiui/react/visually-hidden';
import { announce, observeTracking, type TrackAction, type TrackEvent } from '@kiui/react/tracking';
import {
  Box as GroupBox,
  Button as GroupButton,
  Code as GroupCode,
  Container as GroupContainer,
  DescriptionDetails as GroupDescriptionDetails,
  DescriptionList as GroupDescriptionList,
  DescriptionTerm as GroupDescriptionTerm,
  Dialog as GroupDialog,
  Disclosure as GroupDisclosure,
  DisclosureSummary as GroupDisclosureSummary,
  Grid as GroupGrid,
  Icon as GroupIcon,
  Image as GroupImage,
  Label as GroupLabel,
  Link as GroupLink,
  List as GroupList,
  ListItem as GroupListItem,
  Meter as GroupMeter,
  Nav as GroupNav,
  Pre as GroupPre,
  Stack as GroupStack,
  Status as GroupStatus,
  Table as GroupTable,
  TableBody as GroupTableBody,
  TableCell as GroupTableCell,
  TableRow as GroupTableRow,
  TableScroll as GroupTableScroll,
  Tag as GroupTag,
  Text as GroupText,
  Article as GroupArticle,
  Section as GroupSection,
  VisuallyHidden as GroupVisuallyHidden,
} from '@kiui/react/base';
import {
  ButtonGroup as GroupButtonGroup,
  Card as GroupCard,
  ClickableText as GroupClickableText,
  CodeBlock as GroupCodeBlock,
  CopyButton as GroupCopyButton,
  DataTable as GroupDataTable,
  ModalDialogBody as GroupDialogBody,
  Drawer as GroupDrawer,
  DrawerHeader as GroupDrawerHeader,
  ModalDialogHeader as GroupDialogHeader,
  Gallery as GroupGallery,
  Menu as GroupMenu,
  MenuItem as GroupMenuItem,
  ModalDialog as GroupModalDialog,
  NavList as GroupNavList,
  NavListLink as GroupNavListLink,
  NavTab as GroupNavTab,
  NavTabs as GroupNavTabs,
} from '@kiui/react/compositions';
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
} from '@kiui/react/forms';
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
const listVariant: ListVariant = 'plain';
const drawerSide: DrawerSide = 'end';
type Size = { id: string; name: string; kb: number };
const sizeRows: Size[] = [{ id: 'menu', name: 'Menu', kb: 3 }];
const sizeColumns: DataTableColumn<Size>[] = [{ key: 'name', header: 'Name', rowHeader: true }, { key: 'kb', header: 'kB' }];
const photos: GalleryImage[] = [{ src: '/lake.jpg', alt: 'A lake' }];
const tab: NavTabProps = { href: '/button', 'aria-current': 'page', children: 'Button.tsx' };
const snippet: CodeBlockProps = { code: 'pnpm build', title: 'Terminal', lineNumbers: true };
const gridWidth: GridMinChildWidth = 'xs';
const containerSize: ContainerSize = 'xl';
const imageRatio: ImageRatio = '16/9';
const level: MeterProps = { 'aria-label': 'React', value: 4, max: 5, steps: 5 };
const sizeCell: TableCellProps = { label: 'Size', children: '0 kB' };
const detailsDirection: DescriptionListDirection = 'row';
const dialogSize: DialogSize = 'sm';
const menuId: MenuProps['id'] = 'options';
const section: SectionProps = { 'aria-label': 'Projects' };
const panelProps: AccessibleName & BaseProps = { 'aria-label': 'Notes', testId: 'notes' };
const header: ModalDialogHeaderProps = { title: <><Icon type="file" /> Settings</>, closeLabel: 'Close', level: 2 };
const copy: CopyButtonProps = { value: 'pnpm build', copiedLabel: 'Copied', children: 'Copy' };
const faq: DisclosureProps = { name: 'faq', trackingId: 'consumer.faq' };
const clearOnSubmit: FormProps['clearOnSubmit'] = true;
const email: FormInputProps = { label: 'Email', name: 'email', type: 'email', error: 'Enter your email' };
const bio: FormTextAreaProps = { label: 'Bio', name: 'bio', rows: 4 };
const plan: FormSelectProps = { label: 'Plan', name: 'plan', hint: 'You can change it later' };
const terms: FormCheckboxProps = { label: 'I accept the terms', name: 'terms', required: true };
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
    <Article aria-label="Lake map">
      <Card media={<img src="/lake.jpg" alt="" />} title="Lake map" href="https://lake.example.com" newTabLabel="Opens in a new tab" titleLevel={2} meta="2026" />
    </Article>
    <Section {...section} className={cn('px-4', 'px-6')}>Projects</Section>
    <Section {...panelProps}>Notes</Section>
    <Nav aria-label="Main">
      <List variant={listVariant} gap="sm"><ListItem><a href="/">Home</a></ListItem></List>
    </Nav>

    <Container size={containerSize}>
      <VisuallyHidden focusable><Link href="#main">Skip to content</Link></VisuallyHidden>
      <Grid minChildWidth={gridWidth} gap="xl">
        <Image src="/lake.jpg" alt="A lake" ratio={imageRatio} />
        <Meter {...level} />
        <Meter label="TypeScript" value={0.8} />
        <Pre><Code>pnpm build</Code></Pre>
        <Link href="/react" variant="pill" size="sm">React</Link>
      </Grid>
      <TableScroll aria-labelledby="sizes">
        <Table>
          <TableCaption id="sizes">Sizes</TableCaption>
          <TableHead><TableRow><TableHeader>Option</TableHeader><TableHeader>Size</TableHeader></TableRow></TableHead>
          <TableBody><TableRow><TableHeader scope="row">Dialog</TableHeader><TableCell {...sizeCell} /></TableRow></TableBody>
          <TableFooter><TableRow><TableHeader scope="row">Total</TableHeader><TableCell>0 kB</TableCell></TableRow></TableFooter>
        </Table>
      </TableScroll>
      <DescriptionList direction={detailsDirection}>
        <Stack gap="xs"><DescriptionTerm>Year</DescriptionTerm><DescriptionDetails>2026</DescriptionDetails></Stack>
      </DescriptionList>
      <Dialog aria-label="Settings" size={dialogSize} open={false} onClose={() => {}}>Settings</Dialog>
      <Disclosure {...faq}><DisclosureSummary>More</DisclosureSummary>Details</Disclosure>
      <Status>Copied</Status>
      <Menu id={menuId} trigger={<Button variant="outline">Options</Button>}>
        <MenuItem checked closeOnClick={false}>Wrap lines</MenuItem>
        <MenuLink href="/settings">Settings</MenuLink>
      </Menu>
      <ModalDialog open={false} onClose={() => {}} size="lg" testId="settings">
        <ModalDialogHeader {...header} />
        <ModalDialogBody>Settings</ModalDialogBody>
        <ModalDialogFooter><Button>Save</Button></ModalDialogFooter>
      </ModalDialog>
      <CopyButton {...copy} />
      <Drawer side={drawerSide} open={false} onClose={() => {}}>
        <DrawerHeader title="Menu" closeLabel="Close menu" />
        <DrawerBody>Links</DrawerBody>
        <DrawerFooter><Button>Sign out</Button></DrawerFooter>
      </Drawer>
      <NavList aria-label="Docs">
        <NavListLink href="/" aria-current="page">Home</NavListLink>
        <NavListGroup label="Guides" open><NavListLink href="/forms">Forms</NavListLink></NavListGroup>
      </NavList>
      <NavTabs aria-label="Open files"><NavTab {...tab} /></NavTabs>
      <CodeBlock {...snippet} actions={<CopyButton value={snippet.code} copiedLabel="Copied">Copy</CopyButton>} />
      <DataTable caption="Sizes" rows={sizeRows} columns={sizeColumns} rowKey="id" scroll />
      <Gallery images={photos} ratio="4/3" minChildWidth="2xs" />
    </Container>

    <Form clearOnSubmit={clearOnSubmit} aria-label="Sign up">
      <Input aria-label="Search" state={inputState} />
      <TextArea aria-label="Notes" resize={textAreaResize} />
      <Select aria-label="Sort" size={selectSize}><option>Newest</option></Select>
      <Checkbox aria-label="All" size={checkboxSize} />
      <Checkbox label="Remember me" name="remember" />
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
        <GroupCopyButton value="pnpm build" copiedLabel="Copied" aria-label="Copy" />
        <GroupMenu trigger={<GroupButton>More</GroupButton>}><GroupMenuItem>Rename</GroupMenuItem></GroupMenu>
      </GroupButtonGroup>
      <GroupModalDialog>
        <GroupDialogHeader title="Group imports" closeLabel="Close" />
        <GroupDialogBody>Body</GroupDialogBody>
      </GroupModalDialog>
      <GroupDrawer><GroupDrawerHeader title="Group menu" closeLabel="Close" /></GroupDrawer>
      <GroupNavList aria-label="Group docs"><GroupNavListLink href="/">Home</GroupNavListLink></GroupNavList>
      <GroupNavTabs aria-label="Group tabs"><GroupNavTab href="/">Home</GroupNavTab></GroupNavTabs>
      <GroupCodeBlock code="pnpm test" />
      <GroupDataTable caption="Group sizes" rows={sizeRows} columns={sizeColumns} />
      <GroupGallery images={photos} columns={2} />
    </GroupCard>
    <GroupContainer>
      <GroupVisuallyHidden>Menu</GroupVisuallyHidden>
      <GroupGrid columns={2}>
        <GroupImage src="/lake.jpg" alt="" />
        <GroupMeter aria-label="React" value={0.8} />
        <GroupPre><GroupCode>pnpm build</GroupCode></GroupPre>
      </GroupGrid>
      <GroupTableScroll aria-label="Sizes">
        <GroupTable><GroupTableBody><GroupTableRow><GroupTableCell>0 kB</GroupTableCell></GroupTableRow></GroupTableBody></GroupTable>
      </GroupTableScroll>
      <GroupDescriptionList>
        <GroupDescriptionTerm>Year</GroupDescriptionTerm><GroupDescriptionDetails>2026</GroupDescriptionDetails>
      </GroupDescriptionList>
      <GroupDialog aria-label="Settings">Settings</GroupDialog>
      <GroupDisclosure><GroupDisclosureSummary>More</GroupDisclosureSummary>Details</GroupDisclosure>
      <GroupStatus visible>Copied</GroupStatus>
      <GroupNav aria-label="Footer">
        <GroupList variant="number"><GroupListItem>One</GroupListItem></GroupList>
      </GroupNav>
      <GroupArticle>Post</GroupArticle>
      <GroupSection aria-label="Posts">Posts</GroupSection>
    </GroupContainer>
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
