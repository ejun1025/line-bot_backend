import messageService from '../services/message.service.js';
import lineBotService from '../services/lineBot.service.js';

/**
 * Message Controller
 * 處理訊息相關的 API 請求
 */

/**
 * 取得所有訊息記錄
 */
export const getAllMessages = (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 50;
    const messages = messageService.getAllMessages(limit);
    
    res.json({
      success: true,
      data: messages,
      count: messages.length,
    });
  } catch (error) {
    console.error('❌ Error getting messages:', error);
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

/**
 * 根據使用者 ID 取得訊息記錄
 */
export const getMessagesByUserId = (req, res) => {
  try {
    const { userId } = req.params;
    const limit = parseInt(req.query.limit) || 20;
    const messages = messageService.getMessagesByUserId(userId, limit);
    
    res.json({
      success: true,
      data: messages,
      count: messages.length,
      userId,
    });
  } catch (error) {
    console.error('❌ Error getting user messages:', error);
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

/**
 * 取得訊息統計
 */
export const getStatistics = (req, res) => {
  try {
    const stats = messageService.getStatistics();
    
    res.json({
      success: true,
      data: stats,
    });
  } catch (error) {
    console.error('❌ Error getting statistics:', error);
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

/**
 * 清除所有訊息記錄
 */
export const clearMessages = (req, res) => {
  try {
    const result = messageService.clearAllMessages();
    
    res.json({
      success: true,
      message: 'All messages cleared successfully',
    });
  } catch (error) {
    console.error('❌ Error clearing messages:', error);
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

/**
 * 測試發送訊息
 */
export const testSendMessage = async (req, res) => {
  try {
    const { userId, message, type = 'text' } = req.body;

    if (!userId || !message) {
      return res.status(400).json({
        success: false,
        error: 'userId and message are required',
      });
    }

    let messageToSend;

    switch (type) {
      case 'text':
        messageToSend = lineBotService.createTextMessage(message);
        break;
      case 'sticker':
        // 預設貼圖
        messageToSend = lineBotService.createStickerMessage('446', '1988');
        break;
      default:
        messageToSend = lineBotService.createTextMessage(message);
    }

    await lineBotService.pushMessage(userId, messageToSend);

    res.json({
      success: true,
      message: 'Message sent successfully',
      data: {
        userId,
        type,
        sentAt: new Date().toISOString(),
      },
    });
  } catch (error) {
    console.error('❌ Error sending test message:', error);
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

/**
 * 測試廣播訊息
 */
export const testBroadcast = async (req, res) => {
  try {
    const { message } = req.body;

    if (!message) {
      return res.status(400).json({
        success: false,
        error: 'message is required',
      });
    }

    const messageToSend = lineBotService.createTextMessage(message);
    await lineBotService.broadcastMessage(messageToSend);

    res.json({
      success: true,
      message: 'Broadcast sent successfully',
      data: {
        sentAt: new Date().toISOString(),
      },
    });
  } catch (error) {
    console.error('❌ Error broadcasting message:', error);
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

/**
 * 取得使用者資料
 */
export const getUserProfile = async (req, res) => {
  try {
    const { userId } = req.params;

    if (!userId) {
      return res.status(400).json({
        success: false,
        error: 'userId is required',
      });
    }

    const profile = await lineBotService.getUserProfile(userId);

    res.json({
      success: true,
      data: profile,
    });
  } catch (error) {
    console.error('❌ Error getting user profile:', error);
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

// Made with Bob
