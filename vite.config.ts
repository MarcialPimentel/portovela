import { defineConfig } from 'vite';
// Relative paths, so the same build works on the website and inside a desktop app later.
export default defineConfig({ base: './', build: { chunkSizeWarningLimit: 1500 }, server: { port: 5410 } });
