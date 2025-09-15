/**
 * local server entry file, for local development
 */
import dotenv from 'dotenv'
import path from 'path'
import { fileURLToPath } from 'url'

// for esm mode
const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

// load env before importing app
dotenv.config({ path: path.join(__dirname, '../.env') })
console.log('Environment loaded in server.ts, GOOGLE_API_KEY exists:', !!process.env.GOOGLE_API_KEY)

import app from './app';

/**
 * start server with port
 */
// 日志记录函数
const log = {
  info: (message: string, data?: any) => {
    console.log(`[INFO] ${new Date().toISOString()} - ${message}`, data ? JSON.stringify(data) : '');
  },
  error: (message: string, error?: any) => {
    console.error(`[ERROR] ${new Date().toISOString()} - ${message}`, error);
  },
  warn: (message: string, data?: any) => {
    console.warn(`[WARN] ${new Date().toISOString()} - ${message}`, data ? JSON.stringify(data) : '');
  }
};

const PORT = process.env.PORT || 3001;

const server = app.listen(PORT, () => {
  log.info(`Server started successfully on port ${PORT}`);
});

/**
 * close server
 */
process.on('SIGTERM', () => {
  console.log('SIGTERM signal received');
  server.close(() => {
    console.log('Server closed');
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  console.log('SIGINT signal received');
  server.close(() => {
    console.log('Server closed');
    process.exit(0);
  });
});

// 导出日志函数供其他模块使用
export { log };
export default app;