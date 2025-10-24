// ملف: vite.config.ts (النسخة النهائية مع اسم الريبو الصحيح)
import path from 'path';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

// 🚀 تم تصحيح اسم الريبوزيتوري هنا
const REPO_NAME = 'energy-map'; 

export default defineConfig(({ mode }) => {
    const env = loadEnv(mode, '.', '');
    return {
      server: {
        port: 3000,
        host: '0.0.0.0',
      },
      // الحل: استخدام اسم الريبو الصحيح كمسار أساسي
      base: `/${REPO_NAME}/`, 
      plugins: [react()],
      resolve: {
        alias: {
          '@': path.resolve(__dirname, '.'),
        }
      }
    };
});