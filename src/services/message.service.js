/**
 * Message Service
 * 處理訊息記錄和管理
 */

// 簡單的記憶體儲存（實際應用應使用資料庫）
let messageHistory = [];

class MessageService {
  /**
   * 儲存訊息記錄
   * @param {Object} messageData - 訊息資料
   */
  saveMessage(messageData) {
    const message = {
      id: Date.now().toString(),
      timestamp: new Date().toISOString(),
      ...messageData,
    };
    
    messageHistory.push(message);
    
    // 只保留最近 100 筆記錄
    if (messageHistory.length > 100) {
      messageHistory = messageHistory.slice(-100);
    }
    
    return message;
  }

  /**
   * 取得所有訊息記錄
   * @param {number} limit - 限制筆數
   * @returns {Array} 訊息記錄陣列
   */
  getAllMessages(limit = 50) {
    return messageHistory.slice(-limit).reverse();
  }

  /**
   * 根據使用者 ID 取得訊息記錄
   * @param {string} userId - 使用者 ID
   * @param {number} limit - 限制筆數
   * @returns {Array} 訊息記錄陣列
   */
  getMessagesByUserId(userId, limit = 20) {
    return messageHistory
      .filter(msg => msg.userId === userId)
      .slice(-limit)
      .reverse();
  }

  /**
   * 取得訊息統計
   * @returns {Object} 統計資料
   */
  getStatistics() {
    const totalMessages = messageHistory.length;
    const uniqueUsers = new Set(messageHistory.map(msg => msg.userId)).size;
    
    // 計算訊息類型分布
    const messageTypes = messageHistory.reduce((acc, msg) => {
      const type = msg.type || 'unknown';
      acc[type] = (acc[type] || 0) + 1;
      return acc;
    }, {});

    // 計算今日訊息數
    const today = new Date().toDateString();
    const todayMessages = messageHistory.filter(
      msg => new Date(msg.timestamp).toDateString() === today
    ).length;

    return {
      totalMessages,
      uniqueUsers,
      messageTypes,
      todayMessages,
      lastMessageTime: messageHistory.length > 0 
        ? messageHistory[messageHistory.length - 1].timestamp 
        : null,
    };
  }

  /**
   * 清除所有訊息記錄
   */
  clearAllMessages() {
    messageHistory = [];
    return { success: true, message: 'All messages cleared' };
  }

  /**
   * 根據 ID 取得單一訊息
   * @param {string} messageId - 訊息 ID
   * @returns {Object|null} 訊息物件
   */
  getMessageById(messageId) {
    return messageHistory.find(msg => msg.id === messageId) || null;
  }
}

// 建立單例
const messageService = new MessageService();

export default messageService;

// Made with Bob
