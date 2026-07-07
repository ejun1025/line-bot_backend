import lineBotService from '../services/lineBot.service.js';
import messageService from '../services/message.service.js';
import { adminConfig } from '../config/line.config.js';
import {
  defaultQuickReply,
  yesNoQuickReply,
  createQuickReplyItem,
  createQuickReply
} from '../utils/quickReply.js';
import {
  welcomeFlexMessage,
  defaultMenuFlexMessage,
  createNotificationCard,
  createProductCard,
} from '../utils/flexMessage.js';

/**
 * 將使用者傳來的訊息同步轉發給管理員（例如你自己的 LINE 帳號）
 * 管理員必須已加同一個官方帳號為好友，才收得到 push message
 * @param {string} userId - 傳訊息的使用者 ID
 * @param {Object} message - 使用者傳的原始 message 物件（event.message）
 */
const notifyAdmin = async (userId, message) => {
  const { adminUserIds } = adminConfig;

  if (!adminUserIds.length) {
    return; // 沒設定 ADMIN_USER_ID，不做轉發
  }

  // 避免管理員自己傳訊息測試 bot 時，又收到一次轉發通知
  const targets = adminUserIds.filter((id) => id !== userId);
  if (!targets.length) {
    return;
  }

  // 組出轉發內容
  let contentSummary;
  if (message.type === 'text') {
    contentSummary = message.text;
  } else if (message.type === 'sticker') {
    contentSummary = '[貼圖訊息]';
  } else {
    contentSummary = `[${message.type} 訊息]`;
  }

  // 盡量帶上使用者顯示名稱，取不到就用 userId
  let displayName = userId;
  try {
    const profile = await lineBotService.getUserProfile(userId);
    if (profile?.displayName) {
      displayName = profile.displayName;
    }
  } catch (error) {
    console.warn('⚠️  無法取得使用者名稱，改用 userId 顯示:', error.message);
  }

  const forwardMessage = lineBotService.createTextMessage(
    `📩 新訊息通知\n來自：${displayName}\n內容：${contentSummary}`
  );

  await Promise.all(
    targets.map((adminId) =>
      lineBotService.pushMessage(adminId, forwardMessage).catch((error) => {
        console.error(`❌ 轉發訊息給管理員 ${adminId} 失敗:`, error.message);
      })
    )
  );
};

/**
 * Webhook Controller
 * 處理來自 LINE Platform 的 Webhook 事件
 */

/**
 * 處理 Webhook 事件
 */
export const handleWebhook = async (req, res) => {
  try {
    const events = req.body.events;

    // 處理每個事件
    const results = await Promise.all(
      events.map(event => handleEvent(event))
    );

    res.json({ success: true, results });
  } catch (error) {
    console.error('❌ Error handling webhook:', error);
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
};

/**
 * 處理單一事件
 */
const handleEvent = async (event) => {
  console.log('📨 Received event:', event.type);

  try {
    switch (event.type) {
      case 'message':
        return await handleMessageEvent(event);
      case 'follow':
        return await handleFollowEvent(event);
      case 'unfollow':
        return await handleUnfollowEvent(event);
      case 'postback':
        return await handlePostbackEvent(event);
      default:
        console.log(`⚠️  Unhandled event type: ${event.type}`);
        return { success: true, message: 'Event type not handled' };
    }
  } catch (error) {
    console.error('❌ Error handling event:', error);
    throw error;
  }
};

/**
 * 處理訊息事件
 */
const handleMessageEvent = async (event) => {
  const { replyToken, message, source } = event;
  const userId = source.userId;

  // 儲存訊息記錄
  messageService.saveMessage({
    userId,
    type: message.type,
    text: message.text,
    eventType: 'message',
  });

  // 同步轉發給管理員（不等待完成，避免拖慢回覆使用者的速度）
  notifyAdmin(userId, message).catch((error) => {
    console.error('❌ 轉發訊息給管理員時發生錯誤:', error.message);
  });

  // 根據訊息類型處理
  if (message.type === 'text') {
    return await handleTextMessage(replyToken, message.text, userId);
  } else if (message.type === 'sticker') {
    return await handleStickerMessage(replyToken, message);
  } else {
    // 其他類型訊息
    const replyMessage = lineBotService.createTextMessage(
      '收到您的訊息了！目前我只能處理文字訊息喔 😊'
    );
    await lineBotService.replyMessage(replyToken, replyMessage);
    return { success: true, type: message.type };
  }
};

/**
 * 處理文字訊息
 */
const handleTextMessage = async (replyToken, text, userId) => {
  const lowerText = text.toLowerCase().trim();

  let replyMessages = [];

  // 根據關鍵字回覆
  switch (lowerText) {
    case 'hello':
    case 'hi':
    case '你好':
    case '嗨':
      replyMessages = [
        lineBotService.createTextMessage(
          '你好！很高興見到你 👋\n請問有什麼可以幫助你的嗎？',
          defaultQuickReply
        ),
      ];
      break;

    case '選單':
    case 'menu':
      replyMessages = [
        lineBotService.createTextMessage('這是我們的功能選單：'),
        defaultMenuFlexMessage,
      ];
      break;

    case '關於':
    case 'about':
      replyMessages = [
        createNotificationCard({
          title: '關於我們',
          message: '我們是一個提供優質服務的 LINE Bot。\n\n功能包括：\n• 即時客服\n• 產品查詢\n• 最新優惠通知\n• 常見問題解答',
          type: 'info',
        }),
      ];
      break;

    case '聯絡':
    case 'contact':
      const contactQuickReply = createQuickReply([
        createQuickReplyItem('📧 Email', 'email'),
        createQuickReplyItem('📞 電話', 'phone'),
        createQuickReplyItem('💬 線上客服', 'chat'),
      ]);
      replyMessages = [
        lineBotService.createTextMessage(
          '📞 聯絡方式\n\nEmail: support@example.com\n電話: 02-1234-5678\n營業時間: 週一至週五 9:00-18:00',
          contactQuickReply
        ),
      ];
      break;

    case 'faq':
    case '常見問題':
      replyMessages = [
        lineBotService.createTextMessage(
          '❓ 常見問題\n\nQ: 如何使用這個 Bot？\nA: 直接輸入關鍵字或點選選單即可。\n\nQ: 營業時間？\nA: 週一至週五 9:00-18:00\n\nQ: 如何聯絡客服？\nA: 請輸入「聯絡」查看聯絡方式。'
        ),
      ];
      break;

    case '優惠':
    case 'promotion':
      // 範例產品卡片
      const productCard = createProductCard({
        name: '限時優惠商品',
        price: '999',
        description: '現在購買享有特別優惠！數量有限，售完為止。',
        imageUrl: 'https://via.placeholder.com/1024x768/FF5551/ffffff?text=Special+Offer',
        url: 'https://example.com/product',
      });
      replyMessages = [
        lineBotService.createTextMessage('🎁 最新優惠來了！'),
        productCard,
      ];
      break;

    case '測試':
    case 'test':
      replyMessages = [
        lineBotService.createTextMessage(
          '這是一個測試訊息，包含 Quick Reply',
          yesNoQuickReply
        ),
      ];
      break;

    case '是':
    case 'yes':
      replyMessages = [
        lineBotService.createTextMessage('太好了！✅'),
      ];
      break;

    case '否':
    case 'no':
      replyMessages = [
        lineBotService.createTextMessage('了解，謝謝您的回覆 ❌'),
      ];
      break;

    default:
      // 預設回覆
      replyMessages = [
        lineBotService.createTextMessage(
          `你說：「${text}」\n\n我還在學習中，目前可以回應以下關鍵字：\n• 選單\n• 關於\n• 聯絡\n• FAQ\n• 優惠\n• 測試`,
          defaultQuickReply
        ),
      ];
  }

  await lineBotService.replyMessage(replyToken, replyMessages);
  return { success: true, replied: true };
};

/**
 * 處理貼圖訊息
 */
const handleStickerMessage = async (replyToken, message) => {
  const replyMessage = lineBotService.createStickerMessage('446', '1988');
  await lineBotService.replyMessage(replyToken, replyMessage);
  return { success: true, type: 'sticker' };
};

/**
 * 處理追蹤事件（使用者加入好友）
 */
const handleFollowEvent = async (event) => {
  const { replyToken, source } = event;
  const userId = source.userId;

  console.log(`✅ New follower: ${userId}`);

  // 儲存事件記錄
  messageService.saveMessage({
    userId,
    type: 'follow',
    eventType: 'follow',
  });

  // 發送歡迎訊息
  const replyMessages = [
    welcomeFlexMessage,
    lineBotService.createTextMessage(
      '輸入「選單」查看所有功能，或直接開始對話！',
      defaultQuickReply
    ),
  ];

  await lineBotService.replyMessage(replyToken, replyMessages);
  return { success: true, event: 'follow' };
};

/**
 * 處理取消追蹤事件（使用者封鎖）
 */
const handleUnfollowEvent = async (event) => {
  const { source } = event;
  const userId = source.userId;

  console.log(`❌ User unfollowed: ${userId}`);

  // 儲存事件記錄
  messageService.saveMessage({
    userId,
    type: 'unfollow',
    eventType: 'unfollow',
  });

  return { success: true, event: 'unfollow' };
};

/**
 * 處理 Postback 事件
 */
const handlePostbackEvent = async (event) => {
  const { replyToken, postback, source } = event;
  const userId = source.userId;

  console.log('📮 Postback data:', postback.data);

  // 儲存事件記錄
  messageService.saveMessage({
    userId,
    type: 'postback',
    data: postback.data,
    eventType: 'postback',
  });

  const replyMessage = lineBotService.createTextMessage(
    `收到 Postback: ${postback.data}`
  );

  await lineBotService.replyMessage(replyToken, replyMessage);
  return { success: true, event: 'postback' };
};

// Made with Bob
