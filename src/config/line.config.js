import dotenv from 'dotenv';

dotenv.config();

export const lineConfig = {
  channelSecret: process.env.LINE_CHANNEL_SECRET || '',
  channelAccessToken: process.env.LINE_CHANNEL_ACCESS_TOKEN || '',
};

export const serverConfig = {
  port: process.env.PORT || 3000,
  nodeEnv: process.env.NODE_ENV || 'development',
  frontendUrl: process.env.FRONTEND_URL || 'http://localhost:5173',
};

// 轉發通知設定
export const adminConfig = {
  // 收到使用者訊息時，要同步通知的 LINE userId（例如你自己的帳號）
  // 可以填多個，用逗號分隔，例如：Uxxxxxxx1,Uxxxxxxx2
  adminUserIds: (process.env.ADMIN_USER_ID || '')
    .split(',')
    .map((id) => id.trim())
    .filter(Boolean),
};

// Validate required environment variables
export const validateConfig = () => {
  const requiredVars = ['LINE_CHANNEL_SECRET', 'LINE_CHANNEL_ACCESS_TOKEN'];
  const missing = requiredVars.filter(varName => !process.env[varName]);
  
  if (missing.length > 0) {
    console.warn(`⚠️  Warning: Missing environment variables: ${missing.join(', ')}`);
    console.warn('⚠️  Please set them in .env file for LINE Bot to work properly.');
  }
  
  return missing.length === 0;
};

// Made with Bob
