import express from 'express';
import {
  getAllMessages,
  getMessagesByUserId,
  getStatistics,
  clearMessages,
  testSendMessage,
  testBroadcast,
  getUserProfile,
} from '../controllers/message.controller.js';

const router = express.Router();

/**
 * API Routes
 * 提供前端管理介面使用的 API 端點
 */

// 訊息相關
router.get('/messages', getAllMessages);
router.get('/messages/user/:userId', getMessagesByUserId);
router.get('/statistics', getStatistics);
router.delete('/messages', clearMessages);

// 測試功能
router.post('/test/send', testSendMessage);
router.post('/test/broadcast', testBroadcast);

// 使用者資料
router.get('/user/:userId', getUserProfile);

// 健康檢查
router.get('/health', (req, res) => {
  res.json({
    success: true,
    message: 'API is running',
    timestamp: new Date().toISOString(),
  });
});

export default router;

// Made with Bob
