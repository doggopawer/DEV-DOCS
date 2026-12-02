import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { vaultFiles } from './vaultFiles';

const notes = fileURLToPath(new URL('../notes/', import.meta.url));
const local = { host: '127.0.0.1', port: 4178, strictPort: true };

export default defineConfig({
  base: '/system/',
  plugins: [react(), vaultFiles(notes)],
  server: local,
  preview: local,
});
