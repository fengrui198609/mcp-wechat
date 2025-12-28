/**
 * 消息存储和历史记录
 */

import { WxMessage } from '../wechat-client.js';

interface MessageStore {
  messages: WxMessage[];
  maxSize: number;
}

// 消息存储（内存中）
const store: MessageStore = {
  messages: [],
  maxSize: 1000,
};

/**
 * 添加消息到存储
 */
export function addMessage(msg: WxMessage): void {
  store.messages.push(msg);

  // 保持存储大小限制
  if (store.messages.length > store.maxSize) {
    store.messages = store.messages.slice(-store.maxSize);
  }
}

/**
 * 获取最近的消息
 */
export function getRecentMessages(count: number = 50): WxMessage[] {
  return store.messages.slice(-count);
}

/**
 * 按发送者获取消息
 */
export function getMessagesBySender(sender: string, count: number = 50): WxMessage[] {
  return store.messages
    .filter(msg => msg.sender === sender)
    .slice(-count);
}

/**
 * 按群聊获取消息
 */
export function getMessagesByRoom(roomId: string, count: number = 50): WxMessage[] {
  return store.messages
    .filter(msg => msg.roomId === roomId)
    .slice(-count);
}

/**
 * 搜索消息内容
 */
export function searchMessages(keyword: string, count: number = 50): WxMessage[] {
  return store.messages
    .filter(msg => msg.content.includes(keyword))
    .slice(-count);
}

/**
 * 清空消息存储
 */
export function clearMessages(): void {
  store.messages = [];
}

/**
 * 获取消息统计
 */
export function getMessageStats(): {
  total: number;
  byType: Record<number, number>;
  byRoom: Record<string, number>;
} {
  const byType: Record<number, number> = {};
  const byRoom: Record<string, number> = {};

  for (const msg of store.messages) {
    byType[msg.type] = (byType[msg.type] || 0) + 1;
    if (msg.roomId) {
      byRoom[msg.roomId] = (byRoom[msg.roomId] || 0) + 1;
    }
  }

  return {
    total: store.messages.length,
    byType,
    byRoom,
  };
}
