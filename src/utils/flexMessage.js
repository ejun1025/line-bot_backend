/**
 * Flex Message 工具函數
 * 用於建立 LINE Bot 的彈性訊息卡片
 */

/**
 * 建立基本的 Flex Message 卡片
 * @param {string} title - 卡片標題
 * @param {string} description - 卡片描述
 * @param {string} imageUrl - 圖片 URL（選填）
 * @returns {Object} Flex Message 物件
 */
export const createBasicFlexMessage = (title, description, imageUrl = null) => {
  const contents = {
    type: 'bubble',
    body: {
      type: 'box',
      layout: 'vertical',
      contents: [
        {
          type: 'text',
          text: title,
          weight: 'bold',
          size: 'xl',
          wrap: true,
        },
        {
          type: 'text',
          text: description,
          size: 'sm',
          color: '#666666',
          wrap: true,
          margin: 'md',
        },
      ],
    },
  };

  // 如果有提供圖片 URL，加入 hero 區塊
  if (imageUrl) {
    contents.hero = {
      type: 'image',
      url: imageUrl,
      size: 'full',
      aspectRatio: '20:13',
      aspectMode: 'cover',
    };
  }

  return {
    type: 'flex',
    altText: title,
    contents: contents,
  };
};

/**
 * 建立產品展示卡片
 * @param {Object} product - 產品資訊
 * @returns {Object} Flex Message 物件
 */
export const createProductCard = (product) => {
  const { name, price, description, imageUrl, url } = product;

  return {
    type: 'flex',
    altText: `產品：${name}`,
    contents: {
      type: 'bubble',
      hero: {
        type: 'image',
        url: imageUrl || 'https://via.placeholder.com/1024x768',
        size: 'full',
        aspectRatio: '20:13',
        aspectMode: 'cover',
      },
      body: {
        type: 'box',
        layout: 'vertical',
        contents: [
          {
            type: 'text',
            text: name,
            weight: 'bold',
            size: 'xl',
            wrap: true,
          },
          {
            type: 'box',
            layout: 'baseline',
            margin: 'md',
            contents: [
              {
                type: 'text',
                text: `NT$ ${price}`,
                size: 'xl',
                color: '#FF5551',
                weight: 'bold',
                flex: 0,
              },
            ],
          },
          {
            type: 'text',
            text: description,
            size: 'sm',
            color: '#666666',
            wrap: true,
            margin: 'md',
          },
        ],
      },
      footer: {
        type: 'box',
        layout: 'vertical',
        spacing: 'sm',
        contents: [
          {
            type: 'button',
            style: 'primary',
            height: 'sm',
            action: {
              type: 'uri',
              label: '查看詳情',
              uri: url || 'https://example.com',
            },
          },
          {
            type: 'button',
            style: 'link',
            height: 'sm',
            action: {
              type: 'message',
              label: '加入購物車',
              text: `加入購物車：${name}`,
            },
          },
        ],
      },
    },
  };
};

/**
 * 建立通知卡片
 * @param {Object} notification - 通知資訊
 * @returns {Object} Flex Message 物件
 */
export const createNotificationCard = (notification) => {
  const { title, message, timestamp, type = 'info' } = notification;

  // 根據類型設定顏色
  const colors = {
    info: '#17c1e8',
    success: '#82d616',
    warning: '#fbcf33',
    error: '#ea0606',
  };

  return {
    type: 'flex',
    altText: title,
    contents: {
      type: 'bubble',
      body: {
        type: 'box',
        layout: 'vertical',
        contents: [
          {
            type: 'box',
            layout: 'horizontal',
            contents: [
              {
                type: 'text',
                text: title,
                weight: 'bold',
                size: 'lg',
                color: colors[type] || colors.info,
                flex: 0,
              },
            ],
          },
          {
            type: 'separator',
            margin: 'md',
          },
          {
            type: 'text',
            text: message,
            size: 'sm',
            wrap: true,
            margin: 'md',
          },
          {
            type: 'text',
            text: timestamp || new Date().toLocaleString('zh-TW'),
            size: 'xs',
            color: '#aaaaaa',
            margin: 'md',
          },
        ],
      },
    },
  };
};

/**
 * 建立選單卡片
 * @param {Array} menuItems - 選單項目陣列
 * @returns {Object} Flex Message 物件
 */
export const createMenuCard = (menuItems) => {
  const contents = menuItems.map((item) => ({
    type: 'button',
    style: 'link',
    height: 'sm',
    action: {
      type: 'message',
      label: item.label,
      text: item.text || item.label,
    },
  }));

  return {
    type: 'flex',
    altText: '選單',
    contents: {
      type: 'bubble',
      body: {
        type: 'box',
        layout: 'vertical',
        contents: [
          {
            type: 'text',
            text: '📋 功能選單',
            weight: 'bold',
            size: 'xl',
            margin: 'md',
          },
          {
            type: 'separator',
            margin: 'md',
          },
        ],
      },
      footer: {
        type: 'box',
        layout: 'vertical',
        spacing: 'sm',
        contents: contents,
        margin: 'sm',
      },
    },
  };
};

/**
 * 預設的歡迎卡片
 */
export const welcomeFlexMessage = createBasicFlexMessage(
  '歡迎使用 LINE Bot！',
  '感謝您加入我們的官方帳號。我們提供多種功能，請輸入「選單」查看所有可用功能。',
  'https://via.placeholder.com/1024x768/17c1e8/ffffff?text=Welcome'
);

/**
 * 預設的功能選單
 */
export const defaultMenuFlexMessage = createMenuCard([
  { label: '📋 查看選單', text: '選單' },
  { label: 'ℹ️ 關於我們', text: '關於' },
  { label: '📞 聯絡我們', text: '聯絡' },
  { label: '❓ 常見問題', text: 'FAQ' },
  { label: '🎁 最新優惠', text: '優惠' },
]);

// Made with Bob
