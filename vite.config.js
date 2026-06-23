import { defineConfig } from 'vite'

// Minimal Vite config. `server.host` lets you open the game on your phone
// using the "Network" URL that Vite prints when you run `npm run dev`.
export default defineConfig({
  server: {
    host: true,
  },
})
