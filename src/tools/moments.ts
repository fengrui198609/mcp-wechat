/**
 * 朋友圈相关工具
 * 注意：WeChatFerry 只支持刷新朋友圈，不支持直接获取朋友圈内容
 */

import { z } from 'zod';
import { getWeChatClient } from '../wechat-client.js';

// 刷新朋友圈
export const refreshPyqSchema = {
  start_id: z.string().optional().describe('起始 ID，用于分页获取更多朋友圈（0 或不填表示最新页）'),
};

export async function refreshPyqHandler(params: { start_id?: string }) {
  const client = getWeChatClient();
  const success = client.refreshPyq(params.start_id || '0');
  return {
    success,
    message: success
      ? '朋友圈刷新请求已发送。刷新后的内容会通过消息回调返回，消息类型为 0（朋友圈消息）'
      : '朋友圈刷新失败',
  };
}

// 工具定义
export const momentsToolDefinitions = [
  {
    name: 'refresh_pyq',
    description: '刷新朋友圈（刷新后的内容会通过消息回调返回）',
    schema: refreshPyqSchema,
    handler: refreshPyqHandler,
  },
];
