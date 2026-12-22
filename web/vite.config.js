import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import path from 'path';

export default defineConfig({
    plugins: [
        vue(),
    ],
    base:    process.env.VITE_BASE || '/',
    root:    path.resolve(__dirname, '../src'),
    publicDir: path.resolve(__dirname, '../public'),
    build:   {
        outDir:     path.resolve(__dirname, '../dist'),
        emptyOutDir: true,
    },
    server:  {
        port:  5173,
        proxy: {
            '/api': 'http://127.0.0.1:3000',
        },
    },
});
