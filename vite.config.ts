// ملف: vite.config.ts (النسخة النهائية بعد التعديل)
import path from 'path';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
    const env = loadEnv(mode, '.', '');
    return {
      server: {
        port: 3000,
        host: '0.0.0.0',
      },
      plugins: [react()],
      // تم إزالة تعيين مفاتيح الـ API في الـ define
      resolve: {
        alias: {
          '@': path.resolve(__dirname, '.'),
        }
      }
    };
});