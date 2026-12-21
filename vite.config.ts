import { defineConfig } from 'vite';
import { svelte } from '@sveltejs/vite-plugin-svelte';

// base './' lets the build run from any GitHub Pages sub-path
export default defineConfig({
  base: './',
  plugins: [svelte()],
});
