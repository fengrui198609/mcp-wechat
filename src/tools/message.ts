/**
 * 消息相关工具
 */

import { z } from 'zod';
import { getWeChatClient } from '../wechat-client.js';

// 发送文本消息
export const sendTextSchema = {
  receiver: z.string().describe('接收者的 wxid（好友或群聊ID）'),
  content: z.string().describe('要发送的消息内容'),
  mentions: z.array(z.string()).optional().describe('要@的人的 wxid 列表（仅群聊有效，@所有人用 notify@all）'),
};

export async function sendTextHandler(params: { receiver: string; content: string; mentions?: string[] }) {
  const client = getWeChatClient();
  const success = client.sendText(params.receiver, params.content, params.mentions);
  return {
    success,
    message: success ? '消息发送成功' : '消息发送失败',
  };
}

// 发送图片
export const sendImageSchema = {
  receiver: z.string().describe('接收者的 wxid'),
  image_path: z.string().describe('图片文件的绝对路径'),
};

export async function sendImageHandler(params: { receiver: string; image_path: string }) {
  const client = getWeChatClient();
  const success = await client.sendImage(params.receiver, params.image_path);
  return {
    success,
    message: success ? '图片发送成功' : '图片发送失败',
  };
}

// 发送文件
export const sendFileSchema = {
  receiver: z.string().describe('接收者的 wxid'),
  file_path: z.string().describe('文件的绝对路径'),
};

export async function sendFileHandler(params: { receiver: string; file_path: string }) {
  const client = getWeChatClient();
  const success = await client.sendFile(params.receiver, params.file_path);
  return {
    success,
    message: success ? '文件发送成功' : '文件发送失败',
  };
}

// 发送表情
export const sendEmotionSchema = {
  receiver: z.string().describe('接收者的 wxid'),
  emotion_path: z.string().describe('表情文件的绝对路径（支持 GIF）'),
};

export async function sendEmotionHandler(params: { receiver: string; emotion_path: string }) {
  const client = getWeChatClient();
  const success = await client.sendEmotion(params.receiver, params.emotion_path);
  return {
    success,
    message: success ? '表情发送成功' : '表情发送失败',
  };
}

// 发送链接卡片消息
export const sendLinkSchema = {
  receiver: z.string().describe('接收者的 wxid'),
  title: z.string().describe('链接标题（最多两行）'),
  digest: z.string().describe('链接摘要/描述（最多三行）'),
  url: z.string().describe('点击后跳转的链接 URL'),
  thumb_url: z.string().optional().describe('缩略图 URL（可选）'),
  name: z.string().optional().describe('左下显示的名字（可选）'),
  account: z.string().optional().describe('公众号 ID，gh_ 开头可显示对应头像（可选）'),
};

export async function sendLinkHandler(params: {
  receiver: string;
  title: string;
  digest: string;
  url: string;
  thumb_url?: string;
  name?: string;
  account?: string;
}) {
  const client = getWeChatClient();
  const success = client.sendRichText(
    params.receiver,
    params.title,
    params.digest,
    params.url,
    params.thumb_url,
    params.name,
    params.account
  );
  return {
    success,
    message: success ? '链接消息发送成功' : '链接消息发送失败',
  };
}

// 拍一拍
export const sendPatSchema = {
  room_id: z.string().describe('群聊 ID'),
  wxid: z.string().describe('要拍的群友的 wxid'),
};

export async function sendPatHandler(params: { room_id: string; wxid: string }) {
  const client = getWeChatClient();
  const success = client.sendPatMsg(params.room_id, params.wxid);
  return {
    success,
    message: success ? '拍一拍成功' : '拍一拍失败',
  };
}

// 转发消息
export const forwardMessageSchema = {
  receiver: z.string().describe('接收者的 wxid'),
  msg_id: z.string().describe('要转发的消息 ID'),
};

export async function forwardMessageHandler(params: { receiver: string; msg_id: string }) {
  const client = getWeChatClient();
  const success = client.forwardMsg(params.receiver, params.msg_id);
  return {
    success,
    message: success ? '消息转发成功' : '消息转发失败',
  };
}

// 撤回消息
export const revokeMessageSchema = {
  msg_id: z.string().describe('要撤回的消息 ID'),
};

export async function revokeMessageHandler(params: { msg_id: string }) {
  const client = getWeChatClient();
  const success = client.revokeMsg(params.msg_id);
  return {
    success,
    message: success ? '消息撤回成功' : '消息撤回失败',
  };
}

// 下载附件
export const downloadAttachmentSchema = {
  msg_id: z.string().describe('消息 ID'),
  thumb: z.string().optional().describe('消息中的 thumb 字段（可选）'),
  extra: z.string().optional().describe('消息中的 extra 字段（可选）'),
};

export async function downloadAttachmentHandler(params: { msg_id: string; thumb?: string; extra?: string }) {
  const client = getWeChatClient();
  const success = client.downloadAttach(params.msg_id, params.thumb, params.extra);
  return {
    success,
    message: success ? '附件下载已开始' : '附件下载失败',
  };
}

// 获取语音消息
export const getAudioMsgSchema = {
  msg_id: z.string().describe('消息 ID'),
  save_dir: z.string().describe('MP3 保存目录（必须存在）'),
};

export async function getAudioMsgHandler(params: { msg_id: string; save_dir: string }) {
  const client = getWeChatClient();
  const path = client.getAudioMsg(params.msg_id, params.save_dir);
  return {
    success: !!path,
    path,
    message: path ? `语音已保存到: ${path}` : '获取语音失败',
  };
}

// 工具定义
export const messageToolDefinitions = [
  {
    name: 'send_text',
    description: '发送文本消息给指定的微信好友或群聊',
    schema: sendTextSchema,
    handler: sendTextHandler,
  },
  {
    name: 'send_image',
    description: '发送图片给指定的微信好友或群聊',
    schema: sendImageSchema,
    handler: sendImageHandler,
  },
  {
    name: 'send_file',
    description: '发送文件给指定的微信好友或群聊',
    schema: sendFileSchema,
    handler: sendFileHandler,
  },
  {
    name: 'send_emotion',
    description: '发送表情（GIF/动图）给指定的微信好友或群聊',
    schema: sendEmotionSchema,
    handler: sendEmotionHandler,
  },
  {
    name: 'send_link',
    description: '发送链接卡片消息给指定的微信好友或群聊',
    schema: sendLinkSchema,
    handler: sendLinkHandler,
  },
  {
    name: 'send_pat',
    description: '在群聊中拍一拍某个群友',
    schema: sendPatSchema,
    handler: sendPatHandler,
  },
  {
    name: 'forward_message',
    description: '转发消息给指定的微信好友或群聊',
    schema: forwardMessageSchema,
    handler: forwardMessageHandler,
  },
  {
    name: 'revoke_message',
    description: '撤回已发送的消息（仅限2分钟内发送的消息）',
    schema: revokeMessageSchema,
    handler: revokeMessageHandler,
  },
  {
    name: 'download_attachment',
    description: '下载消息中的附件（图片、视频、文件等）',
    schema: downloadAttachmentSchema,
    handler: downloadAttachmentHandler,
  },
  {
    name: 'get_audio_msg',
    description: '获取语音消息并转换为 MP3 格式',
    schema: getAudioMsgSchema,
    handler: getAudioMsgHandler,
  },
];
