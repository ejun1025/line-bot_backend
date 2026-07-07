import express from 'express';
import cors from 'cors';
import { validateConfig, serverConfig } from './config/line.config.js';
import webhookRoutes from './routes/webhook.routes.js';
import apiRoutes from './routes/api.routes.js';

const app = express();

/**
 * Middleware 設定
 */

// CORS 設定
app.use(cors({
  origin: serverConfig.frontendUrl,
  credentials: true,
}));

// JSON 解析（排除 webhook 路由，因為 LINE SDK middleware 會處理）
app.use((req, res, next) => {
  if (req.path === '/webhook') {
    next();
  } else {
    express.json()(req, res, next);
  }
});

// 請求日誌
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

/**
 * Routes
 */

// 根路由
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'LINE Bot Backend API',
    version: '1.0.0',
    endpoints: {
      webhook: '/webhook',
      api: '/api',
    },
  });
});

// Webhook 路由（LINE Platform）
app.use('/', webhookRoutes);

// API 路由（前端管理介面）
app.use('/api', apiRoutes);

/**
 * 錯誤處理
 */

// 404 處理
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: 'Route not found',
    path: req.path,
  });
});

// 全域錯誤處理
app.use((err, req, res, next) => {
  console.error('❌ Error:', err);
  res.status(err.status || 500).json({
    success: false,
    error: err.message || 'Internal server error',
  });
});

/**
 * 啟動伺服器
 */
const PORT = serverConfig.port;

app.listen(PORT, () => {
  console.log('\n🚀 LINE Bot Backend Server Started');
  console.log('=====================================');
  console.log(`📍 Server running on port: ${PORT}`);
  console.log(`🌍 Environment: ${serverConfig.nodeEnv}`);
  console.log(`🔗 Webhook URL: http://localhost:${PORT}/webhook`);
  console.log(`🔗 API URL: http://localhost:${PORT}/api`);
  console.log('=====================================\n');

  // 驗證環境變數
  const isConfigValid = validateConfig();
  if (!isConfigValid) {
    console.log('⚠️  Please configure LINE credentials in .env file\n');
  } else {
    console.log('✅ LINE Bot configuration is valid\n');
  }
});

export default app;

// Made with Bob
