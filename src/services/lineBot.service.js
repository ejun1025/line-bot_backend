import { messagingApi, validateSignature } from '@line/bot-sdk';
import { lineConfig } from '../config/line.config.js';

/**
 * LINE Bot Service
 * 處理與 LINE Messaging API 的互動
 */
class LineBotService {
  constructor() {
    this.client = new messagingApi.MessagingApiClient({
      channelAccessToken: lineConfig.channelAccessToken,
    });
    this.config = {
      channelSecret: lineConfig.channelSecret,
    };
  }

  /**
   * 回覆訊息
   * @param {string} replyToken - 回覆 token
   * @param {Array|Object} messages - 訊息陣列或單一訊息
   */
  async replyMessage(replyToken, messages) {
    try {
      const messageArray = Array.isArray(messages) ? messages : [messages];
      await this.client.replyMessage({
        replyToken: replyToken,
        messages: messageArray,
      });
      console.log('✅ Message replied successfully');
    } catch (error) {
      console.error('❌ Error replying message:', error);
      throw error;
    }
  }

  /**
   * 推送訊息
   * @param {string} userId - 使用者 ID
   * @param {Array|Object} messages - 訊息陣列或單一訊息
   */
  async pushMessage(userId, messages) {
    try {
      const messageArray = Array.isArray(messages) ? messages : [messages];
      await this.client.pushMessage({
        to: userId,
        messages: messageArray,
      });
      console.log('✅ Message pushed successfully');
    } catch (error) {
      console.error('❌ Error pushing message:', error);
      throw error;
    }
  }

  /**
   * 廣播訊息
   * @param {Array|Object} messages - 訊息陣列或單一訊息
   */
  async broadcastMessage(messages) {
    try {
      const messageArray = Array.isArray(messages) ? messages : [messages];
      await this.client.broadcast({
        messages: messageArray,
      });
      console.log('✅ Message broadcasted successfully');
    } catch (error) {
      console.error('❌ Error broadcasting message:', error);
      throw error;
    }
  }

  /**
   * 取得使用者資料
   * @param {string} userId - 使用者 ID
   * @returns {Object} 使用者資料
   */
  async getUserProfile(userId) {
    try {
      const profile = await this.client.getProfile(userId);
      return profile;
    } catch (error) {
      console.error('❌ Error getting user profile:', error);
      throw error;
    }
  }

  /**
   * 驗證 Webhook 簽名
   * @param {string} body - 請求 body
   * @param {string} signature - X-Line-Signature header
   * @returns {boolean} 驗證結果
   */
  validateSignature(body, signature) {
    try {
      return validateSignature(
        body,
        this.config.channelSecret,
        signature
      );
    } catch (error) {
      console.error('❌ Error validating signature:', error);
      return false;
    }
  }

  /**
   * 建立文字訊息
   * @param {string} text - 訊息文字
   * @param {Object} quickReply - Quick Reply 物件（選填）
   * @returns {Object} 文字訊息物件
   */
  createTextMessage(text, quickReply = null) {
    const message = {
      type: 'text',
      text: text,
    };

    if (quickReply) {
      message.quickReply = quickReply;
    }

    return message;
  }

  /**
   * 建立圖片訊息
   * @param {string} originalContentUrl - 原始圖片 URL
   * @param {string} previewImageUrl - 預覽圖片 URL
   * @returns {Object} 圖片訊息物件
   */
  createImageMessage(originalContentUrl, previewImageUrl) {
    return {
      type: 'image',
      originalContentUrl: originalContentUrl,
      previewImageUrl: previewImageUrl || originalContentUrl,
    };
  }

  /**
   * 建立影片訊息
   * @param {string} originalContentUrl - 原始影片 URL
   * @param {string} previewImageUrl - 預覽圖片 URL
   * @returns {Object} 影片訊息物件
   */
  createVideoMessage(originalContentUrl, previewImageUrl) {
    return {
      type: 'video',
      originalContentUrl: originalContentUrl,
      previewImageUrl: previewImageUrl,
    };
  }

  /**
   * 建立貼圖訊息
   * @param {string} packageId - 貼圖包 ID
   * @param {string} stickerId - 貼圖 ID
   * @returns {Object} 貼圖訊息物件
   */
  createStickerMessage(packageId, stickerId) {
    return {
      type: 'sticker',
      packageId: packageId,
      stickerId: stickerId,
    };
  }
}

// 建立單例
const lineBotService = new LineBotService();

export default lineBotService;

// Made with Bob
