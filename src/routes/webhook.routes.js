import express from 'express';
import { middleware } from '@line/bot-sdk';
import { lineConfig } from '../config/line.config.js';
import { handleWebhook } from '../controllers/webhook.controller.js';

const router = express.Router();

// LINE Bot SDK middleware 配置
const middlewareConfig = {
  channelSecret: lineConfig.channelSecret,
};

/**
 * POST /webhook
 * LINE Platform 的 Webhook 端點
 * 使用 LINE SDK middleware 來驗證請求
 */
router.post(
  '/webhook',
  middleware(middlewareConfig),
  handleWebhook
);

/**
 * GET /webhook
 * 用於驗證 Webhook URL（LINE Platform 設定時會發送 GET 請求）
 */
router.get('/webhook', (req, res) => {
  res.status(200).send('Webhook is ready');
});

export default router;

// Made with Bob
