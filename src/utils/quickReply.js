/**
 * Quick Reply 工具函數
 * 用於建立 LINE Bot 的快速回覆按鈕
 */

/**
 * 建立基本的 Quick Reply 項目
 * @param {string} label - 按鈕顯示文字
 * @param {string} text - 點擊後發送的文字
 * @returns {Object} Quick Reply 項目
 */
export const createQuickReplyItem = (label, text) => {
  return {
    type: 'action',
    action: {
      type: 'message',
      label: label,
      text: text,
    },
  };
};

/**
 * 建立 Quick Reply 選單
 * @param {Array} items - Quick Reply 項目陣列
 * @returns {Object} Quick Reply 物件
 */
export const createQuickReply = (items) => {
  return {
    items: items,
  };
};

/**
 * 預設的 Quick Reply 範例
 */
export const defaultQuickReply = createQuickReply([
  createQuickReplyItem('📋 查看選單', '選單'),
  createQuickReplyItem('ℹ️ 關於我們', '關於'),
  createQuickReplyItem('📞 聯絡我們', '聯絡'),
  createQuickReplyItem('❓ 常見問題', 'FAQ'),
]);

/**
 * 建立是/否 Quick Reply
 */
export const yesNoQuickReply = createQuickReply([
  createQuickReplyItem('✅ 是', '是'),
  createQuickReplyItem('❌ 否', '否'),
]);

/**
 * 建立數字選擇 Quick Reply
 * @param {number} max - 最大數字
 * @returns {Object} Quick Reply 物件
 */
export const createNumberQuickReply = (max = 5) => {
  const items = [];
  for (let i = 1; i <= max; i++) {
    items.push(createQuickReplyItem(`${i}`, `${i}`));
  }
  return createQuickReply(items);
};

// Made with Bob
