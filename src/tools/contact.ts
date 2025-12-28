/**
 * 联系人和群聊管理工具
 */

import { z } from 'zod';
import { getWeChatClient } from '../wechat-client.js';

// 获取当前登录用户信息
export const getSelfInfoSchema = {};

export async function getSelfInfoHandler() {
  const client = getWeChatClient();
  const info = client.getSelfInfo();
  const wxid = client.getSelfWxid();
  const isLoggedIn = client.isLoggedIn();
  return {
    success: !!info,
    logged_in: isLoggedIn,
    wxid,
    data: info,
    message: info ? '获取成功' : '获取用户信息失败',
  };
}

// 获取联系人列表
export const getContactsSchema = {};

export async function getContactsHandler() {
  const client = getWeChatClient();
  const contacts = client.getContacts();
  // 过滤出好友（非群聊、非公众号等）
  const friends = contacts.filter(c =>
    !c.wxid.endsWith('@chatroom') &&
    !c.wxid.startsWith('gh_') &&
    !c.wxid.includes('@')
  );
  return {
    success: true,
    total: contacts.length,
    friends_count: friends.length,
    data: contacts,
  };
}

// 获取指定联系人信息
export const getContactInfoSchema = {
  wxid: z.string().describe('联系人的 wxid'),
};

export async function getContactInfoHandler(params: { wxid: string }) {
  const client = getWeChatClient();
  const info = client.getContactInfo(params.wxid);
  return {
    success: !!info,
    data: info,
    message: info ? '获取成功' : '获取联系人信息失败',
  };
}

// 获取群聊列表
export const getChatRoomsSchema = {};

export async function getChatRoomsHandler() {
  const client = getWeChatClient();
  const rooms = client.getChatRooms();
  return {
    success: true,
    count: rooms.length,
    data: rooms,
  };
}

// 获取群成员列表
export const getChatRoomMembersSchema = {
  room_id: z.string().describe('群聊 ID（以 @chatroom 结尾）'),
};

export async function getChatRoomMembersHandler(params: { room_id: string }) {
  const client = getWeChatClient();
  const members = client.getChatRoomMembers(params.room_id);
  return {
    success: true,
    count: members.length,
    data: members,
    message: members.length === 0 ? '暂时无法获取群成员列表，请使用数据库查询工具' : '获取成功',
  };
}

// 接受好友请求
export const acceptFriendRequestSchema = {
  v3: z.string().describe('好友请求消息中的 v3 参数（v3 开头的加密字符串）'),
  v4: z.string().describe('好友请求消息中的 v4 参数（v4 开头的 Ticket）'),
  scene: z.number().optional().describe('添加来源场景值（3=微信号搜索，14=群聊，30=扫一扫，默认30）'),
};

export async function acceptFriendRequestHandler(params: { v3: string; v4: string; scene?: number }) {
  const client = getWeChatClient();
  const success = client.acceptFriend(params.v3, params.v4, params.scene ?? 30);
  return {
    success,
    message: success ? '已接受好友请求' : '接受好友请求失败',
  };
}

// 添加群成员（直接拉入，40人以下群）
export const addRoomMembersSchema = {
  room_id: z.string().describe('群聊 ID'),
  wxids: z.array(z.string()).describe('要添加的好友 wxid 列表'),
};

export async function addRoomMembersHandler(params: { room_id: string; wxids: string[] }) {
  const client = getWeChatClient();
  const success = client.addRoomMembers(params.room_id, params.wxids);
  return {
    success,
    message: success ? '已添加群成员' : '添加群成员失败（可能群人数超过40人，需要使用邀请）',
  };
}

// 邀请群成员（发送邀请，40人以上群）
export const inviteRoomMembersSchema = {
  room_id: z.string().describe('群聊 ID'),
  wxids: z.array(z.string()).describe('要邀请的好友 wxid 列表'),
};

export async function inviteRoomMembersHandler(params: { room_id: string; wxids: string[] }) {
  const client = getWeChatClient();
  const success = client.inviteRoomMembers(params.room_id, params.wxids);
  return {
    success,
    message: success ? '邀请已发送' : '邀请失败',
  };
}

// 移出群聊
export const delRoomMembersSchema = {
  room_id: z.string().describe('群聊 ID'),
  wxids: z.array(z.string()).describe('要移出的成员 wxid 列表'),
};

export async function delRoomMembersHandler(params: { room_id: string; wxids: string[] }) {
  const client = getWeChatClient();
  const success = client.delRoomMembers(params.room_id, params.wxids);
  return {
    success,
    message: success ? '已移出群聊' : '移出失败（需要群主或管理员权限）',
  };
}

// 工具定义
export const contactToolDefinitions = [
  {
    name: 'get_self_info',
    description: '获取当前登录的微信用户信息',
    schema: getSelfInfoSchema,
    handler: getSelfInfoHandler,
  },
  {
    name: 'get_contacts',
    description: '获取微信联系人列表（包括好友、群聊、公众号等）',
    schema: getContactsSchema,
    handler: getContactsHandler,
  },
  {
    name: 'get_contact_info',
    description: '获取指定微信联系人的详细信息',
    schema: getContactInfoSchema,
    handler: getContactInfoHandler,
  },
  {
    name: 'get_chat_rooms',
    description: '获取所有群聊列表',
    schema: getChatRoomsSchema,
    handler: getChatRoomsHandler,
  },
  {
    name: 'get_chat_room_members',
    description: '获取指定群聊的成员列表',
    schema: getChatRoomMembersSchema,
    handler: getChatRoomMembersHandler,
  },
  {
    name: 'accept_friend_request',
    description: '接受好友添加请求（需要从消息中获取 v3、v4 参数）',
    schema: acceptFriendRequestSchema,
    handler: acceptFriendRequestHandler,
  },
  {
    name: 'add_room_members',
    description: '直接添加成员到群聊（适用于40人以下的群）',
    schema: addRoomMembersSchema,
    handler: addRoomMembersHandler,
  },
  {
    name: 'invite_room_members',
    description: '邀请成员加入群聊（适用于40人以上的群，需要对方确认）',
    schema: inviteRoomMembersSchema,
    handler: inviteRoomMembersHandler,
  },
  {
    name: 'del_room_members',
    description: '将成员移出群聊（需要群主或管理员权限）',
    schema: delRoomMembersSchema,
    handler: delRoomMembersHandler,
  },
];
