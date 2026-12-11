import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
    plugins: [react()],
    server: {
        port: 53412,
        watch: {
          ignored: ["**/.vs/**"],
        },
    },
    test: {
        environment: 'jsdom',
    },
});