import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import kiui from 'kiui/vite';

export default defineConfig({
  plugins: [react(), tailwindcss(), kiui()],
});
