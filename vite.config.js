import { defineConfig } from 'vite'

// Keep the built site portable, including GitHub Pages' /aming-home/ path.
export default defineConfig({ base: './' })
