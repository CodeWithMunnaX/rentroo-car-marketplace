import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig(({ command, mode }) => {
  const config = { plugins: [tailwindcss(), react()] }
  // `npm run practice` only: two sample users instead of Clerk. Never part of a build.
  if (command === 'serve' && mode === 'practice') {
    config.resolve = {
      alias: { '@clerk/clerk-react': fileURLToPath(new URL('./src/practice/clerk.jsx', import.meta.url)) },
    }
    config.define = {
      'import.meta.env.VITE_CLERK_PUBLISHABLE_KEY': JSON.stringify('practice'),
      'import.meta.env.VITE_BACKEND_URL': JSON.stringify('http://localhost:4000'),
    }
  }
  return config
})
