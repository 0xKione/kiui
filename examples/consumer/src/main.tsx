// Imports KiUI the way an app does. check:consumer typechecks and builds this against the packed tarball
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Button, type ButtonVariant } from '@kiui/button';
import { Button as GroupButton } from '@kiui/base';
import './index.css';

const variant: ButtonVariant = 'primary';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Button variant={variant} testId="btn-primary" trackingId="consumer.button.primary">
      Save
    </Button>
    <GroupButton variant="secondary">Cancel</GroupButton>
  </StrictMode>,
);
