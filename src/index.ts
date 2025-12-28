#!/usr/bin/env node

/**
 * MCP WeChat Server
 * 通过 MCP 协议提供微信操作能力
 */

import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { z } from 'zod';

import { getWeChatClient, WxMessage } from './wechat-client.js';
import { allToolDefinitions } from './tools/index.js';
import { addMessage, getRecentMessages, getMessagesBySender, getMessagesByRoom, searchMessages, getMessageStats } from './utils/message-store.js';

// 创建 MCP Server
const server = new McpServer({
  name: 'mcp-wechat',
  version: '1.0.0',
});

// 获取 WeChat 客户端
const wechatClient = getWeChatClient();

// 注册所有工具
for (const tool of allToolDefinitions) {
  server.tool(
    tool.name,
    tool.description,
    tool.schema,
    async (params: any) => {
      try {
        const result = await tool.handler(params);
        return {
          content: [
            {
              type: 'text' as const,
              text: JSON.stringify(result, null, 2),
            },
          ],
        };
      } catch (error) {
        return {
          content: [
            {
              type: 'text' as const,
              text: JSON.stringify({
                success: false,
                error: error instanceof Error ? error.message : String(error),
              }),
            },
          ],
          isError: true,
        };
      }
    }
  );
}

// 添加获取消息历史的工具
server.tool(
  'get_message_history',
  '获取最近接收到的消息历史记录',
  {
    count: z.number().optional().describe('获取的消息数量（默认50）'),
    sender: z.string().optional().describe('按发送者 wxid 过滤（可选）'),
    room_id: z.string().optional().describe('按群聊 ID 过滤（可选）'),
    keyword: z.string().optional().describe('按关键词搜索（可选）'),
  },
  async (params: { count?: number; sender?: string; room_id?: string; keyword?: string }) => {
    let messages: WxMessage[];
    const count = params.count || 50;

    if (params.keyword) {
      messages = searchMessages(params.keyword, count);
    } else if (params.sender) {
      messages = getMessagesBySender(params.sender, count);
    } else if (params.room_id) {
      messages = getMessagesByRoom(params.room_id, count);
    } else {
      messages = getRecentMessages(count);
    }

    return {
      content: [
        {
          type: 'text' as const,
          text: JSON.stringify({
            success: true,
            count: messages.length,
            data: messages,
          }, null, 2),
        },
      ],
    };
  }
);

// 添加消息统计工具
server.tool(
  'get_message_stats',
  '获取消息统计信息',
  {},
  async () => {
    const stats = getMessageStats();
    return {
      content: [
        {
          type: 'text' as const,
          text: JSON.stringify({
            success: true,
            data: stats,
          }, null, 2),
        },
      ],
    };
  }
);

// 添加连接状态检查工具
server.tool(
  'check_connection',
  '检查与微信的连接状态',
  {},
  async () => {
    const isReady = wechatClient.isReady();
    const isLoggedIn = wechatClient.isLoggedIn();
    let selfInfo = null;

    if (isReady) {
      selfInfo = wechatClient.getSelfInfo();
    }

    return {
      content: [
        {
          type: 'text' as const,
          text: JSON.stringify({
            success: true,
            connected: isReady,
            logged_in: isLoggedIn,
            user: selfInfo,
          }, null, 2),
        },
      ],
    };
  }
);

// 注册资源
server.resource(
  'wechat://contacts',
  'WeChat Contacts',
  async () => {
    const contacts = wechatClient.getContacts();
    return {
      contents: [
        {
          uri: 'wechat://contacts',
          mimeType: 'application/json',
          text: JSON.stringify(contacts, null, 2),
        },
      ],
    };
  }
);

server.resource(
  'wechat://chatrooms',
  'WeChat Chat Rooms',
  async () => {
    const rooms = wechatClient.getChatRooms();
    return {
      contents: [
        {
          uri: 'wechat://chatrooms',
          mimeType: 'application/json',
          text: JSON.stringify(rooms, null, 2),
        },
      ],
    };
  }
);

server.resource(
  'wechat://messages',
  'Recent WeChat Messages',
  async () => {
    const messages = getRecentMessages(100);
    return {
      contents: [
        {
          uri: 'wechat://messages',
          mimeType: 'application/json',
          text: JSON.stringify(messages, null, 2),
        },
      ],
    };
  }
);

// 注册常用提示词
server.prompt(
  'chat_with_friend',
  '与好友聊天的提示词模板',
  {
    friend_name: z.string().describe('好友昵称或备注名'),
    topic: z.string().optional().describe('聊天话题'),
  },
  async (params: { friend_name: string; topic?: string }) => {
    return {
      messages: [
        {
          role: 'user' as const,
          content: {
            type: 'text' as const,
            text: `请帮我与好友「${params.friend_name}」聊天${params.topic ? `，话题是：${params.topic}` : ''}。

请先使用 get_contacts 工具获取联系人列表，找到该好友的 wxid，然后使用 send_text 发送消息。

注意：
1. 保持友好、自然的对话风格
2. 根据聊天内容适当使用表情
3. 避免发送敏感或不当内容`,
          },
        },
      ],
    };
  }
);

server.prompt(
  'reply_to_message',
  '回复消息的提示词模板',
  {
    context: z.string().describe('需要回复的消息内容或上下文'),
  },
  async (params: { context: string }) => {
    return {
      messages: [
        {
          role: 'user' as const,
          content: {
            type: 'text' as const,
            text: `请帮我回复以下消息：

${params.context}

请先使用 get_message_history 查看最近的消息记录，然后使用 send_text 发送合适的回复。

注意：
1. 理解消息的语境和情感
2. 给出恰当、得体的回复
3. 保持对话的连贯性`,
          },
        },
      ],
    };
  }
);

server.prompt(
  'manage_group',
  '管理群聊的提示词模板',
  {
    group_name: z.string().describe('群聊名称'),
    action: z.string().describe('要执行的操作（如：查看成员、发公告、邀请人等）'),
  },
  async (params: { group_name: string; action: string }) => {
    return {
      messages: [
        {
          role: 'user' as const,
          content: {
            type: 'text' as const,
            text: `请帮我管理群聊「${params.group_name}」，执行操作：${params.action}

请先使用 get_chat_rooms 获取群聊列表，找到目标群的 room_id，然后根据操作需求使用相应的工具。

可用工具：
- get_chat_room_members: 获取群成员
- add_room_members: 直接添加成员（40人以下群）
- invite_room_members: 邀请成员入群（40人以上群）
- del_room_members: 移出成员（需要群主权限）
- send_text: 发送群消息（可@成员，使用 mentions 参数）
- send_pat: 拍一拍群友`,
          },
        },
      ],
    };
  }
);

// 启动服务器
async function main() {
  console.error('MCP WeChat Server starting...');

  // 连接到 WeChatFerry
  const connected = await wechatClient.connect();
  if (connected) {
    console.error('Connected to WeChatFerry successfully');

    // 检查登录状态
    const isLoggedIn = wechatClient.isLoggedIn();
    if (isLoggedIn) {
      const selfInfo = wechatClient.getSelfInfo();
      console.error(`Logged in as: ${selfInfo?.name || 'Unknown'} (${selfInfo?.wxid || 'Unknown'})`);
    } else {
      console.error('Warning: WeChat is not logged in. Please login to WeChat first.');
    }

    // 设置消息监听
    wechatClient.onMessage((msg: WxMessage) => {
      addMessage(msg);
      const contentPreview = msg.content.length > 50 ? msg.content.substring(0, 50) + '...' : msg.content;
      console.error(`[MSG] ${msg.isSelf ? 'Sent' : 'Received'} from ${msg.sender}${msg.isGroup ? ` in ${msg.roomId}` : ''}: ${contentPreview}`);
    });
  } else {
    console.error('Warning: Failed to connect to WeChatFerry. Please ensure:');
    console.error('  1. WeChatFerry SDK is properly installed');
    console.error('  2. WeChat version 3.9.12.17 is installed and running');
    console.error('  3. You are on Windows platform');
  }

  // 启动 MCP 服务
  const transport = new StdioServerTransport();
  await server.connect(transport);

  console.error('MCP WeChat Server is running');
}

// 处理退出信号
process.on('SIGINT', async () => {
  console.error('Shutting down...');
  await wechatClient.disconnect();
  process.exit(0);
});

process.on('SIGTERM', async () => {
  console.error('Shutting down...');
  await wechatClient.disconnect();
  process.exit(0);
});

// 处理未捕获的异常
process.on('uncaughtException', (error) => {
  console.error('Uncaught exception:', error);
});

process.on('unhandledRejection', (reason) => {
  console.error('Unhandled rejection:', reason);
});

main().catch((error) => {
  console.error('Fatal error:', error);
  process.exit(1);
});
