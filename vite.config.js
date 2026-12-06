import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    proxy: {
      // التسجيل والدخول => سيرفر الباك إند (لازم يكون السطر الأول)
      '/api/Authentication': {
        target: 'https://qb9ss84m-7168.eun1.devtunnels.ms',
        changeOrigin: true,
      },
      '/api/Portfolios': {
        target: 'https://qb9ss84m-7168.eun1.devtunnels.ms',
        changeOrigin: true,
      },
      '/api/PortfolioProjects': {
        target: 'https://qb9ss84m-7168.eun1.devtunnels.ms',
        changeOrigin: true,
      },
      '/api/Users': {
        target: 'https://qb9ss84m-7168.eun1.devtunnels.ms',
        changeOrigin: true,
      },
      '/api/GithubAccounts': {
        target: 'https://qb9ss84m-7168.eun1.devtunnels.ms',
        changeOrigin: true,
      },
      '/api/Repositories': {
        target: 'https://qb9ss84m-7168.eun1.devtunnels.ms',
        changeOrigin: true,
      },
      '/api/Skills': {
        target: 'https://qb9ss84m-7168.eun1.devtunnels.ms',
        changeOrigin: true,
      },
      '/api/AISuggestions': {
        target: 'https://qb9ss84m-7168.eun1.devtunnels.ms',
        changeOrigin: true,
      },
      // باقي طلبات api => سيرفر الـ AI
      '/api': 'http://localhost:3005',
    },
  },
});
