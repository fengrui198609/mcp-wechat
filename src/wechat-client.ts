/**
 * WeChatFerry 客户端封装
 * 基于 @wechatferry/core 的正确 API 封装
 */

import { EventEmitter } from 'events';
import { FileBox } from 'file-box';

// WeChatFerry 消息类型 (来自 WechatMessageType)
export enum WxMsgType {
  MOMENT = 0,        // 朋友圈消息
  TEXT = 1,          // 文字
  IMAGE = 3,         // 图片
  VOICE = 34,        // 语音
  VERIFY_MSG = 37,   // 好友确认
  SHARE_CARD = 42,   // 名片
  VIDEO = 43,        // 视频
  EMOTICON = 47,     // 表情图片
  LOCATION = 48,     // 位置
  APP = 49,          // 文件/转账/链接/小程序
  VOIP_MSG = 50,     // 语音通话
  MICRO_VIDEO = 62,  // 小视频
  TRANSFER = 2000,   // 转账
  RED_ENVELOPE = 2001, // 红包
  MINI_PROGRAM = 2002, // 小程序
  SYS = 10000,       // 系统消息
  RECALLED = 10002,  // 撤回消息
}

// 联系人信息
export interface Contact {
  wxid: string;
  code: string;
  remark: string;
  name: string;
  country: string;
  province: string;
  city: string;
  gender: number;
}

// 用户信息
export interface UserInfo {
  wxid: string;
  name: string;
  mobile: string;
  home: string;
}

// 消息结构
export interface WxMessage {
  id: string;
  type: WxMsgType;
  sender: string;
  roomId: string;
  content: string;
  timestamp: number;
  isSelf: boolean;
  isGroup: boolean;
  xml?: string;
  extra?: string;
}

// 数据库表信息
export interface DbTable {
  name: string;
  sql: string;
}

// Wechatferry 类型
interface WechatferryInstance {
  start(): void;
  stop(): void;
  startRecvMessage(): number | undefined;
  stopRecvMessage(): void;
  isLogin(): boolean;
  getSelfWxid(): string;
  getUserInfo(): UserInfo;
  getContacts(): Contact[];
  getContactInfo(wxid: string): Contact;
  getMsgTypes(): Map<number, string>;
  getDbNames(): string[];
  getDbTables(db: string): DbTable[];
  execDbQuery(db: string, sql: string): Record<string, unknown>[];
  sendTxt(msg: string, receiver: string, mentions?: string[]): number;
  sendImg(image: any, receiver: string): Promise<number>;
  sendFile(file: any, receiver: string): Promise<number>;
  sendEmotion(emotion: any, receiver: string): Promise<number>;
  sendRichText(desc: {
    name?: string;
    account?: string;
    title?: string;
    digest?: string;
    url?: string;
    thumburl?: string;
  }, receiver: string): number;
  sendPatMsg(roomId: string, wxid: string): number;
  forwardMsg(id: string, receiver: string): number;
  revokeMsg(id: string): number;
  acceptFriend(v3: string, v4: string, scene?: number): number;
  refreshPyq(id: string): number;
  downloadAttach(id: string, thumb?: string, extra?: string): number;
  getAudioMsg(id: string, dir: string): string;
  addRoomMembers(roomId: string, wxidList: string[]): number;
  delRoomMembers(roomId: string, wxidList: string[]): number;
  inviteRoomMembers(roomId: string, wxidList: string[]): number;
  on(event: 'message', callback: (msg: any) => void): void;
}

// WeChatFerry 客户端类
export class WeChatFerryClient extends EventEmitter {
  private wcf: WechatferryInstance | null = null;
  private isConnected: boolean = false;
  private messageCallback: ((msg: WxMessage) => void) | null = null;

  constructor() {
    super();
  }

  /**
   * 连接到 WeChatFerry
   */
  async connect(): Promise<boolean> {
    try {
      // 动态导入 wechatferry
      const { Wechatferry } = await import('@wechatferry/core');

      this.wcf = new Wechatferry() as WechatferryInstance;
      this.wcf.start();
      this.wcf.startRecvMessage();

      this.isConnected = true;
      this.emit('connected');

      // 设置消息监听
      this.wcf.on('message', (msg: any) => {
        const wxMsg = this.parseMessage(msg);
        this.emit('message', wxMsg);
        if (this.messageCallback) {
          this.messageCallback(wxMsg);
        }
      });

      return true;
    } catch (error) {
      console.error('Failed to connect to WeChatFerry:', error);
      this.emit('error', error);
      return false;
    }
  }

  /**
   * 断开连接
   */
  async disconnect(): Promise<void> {
    if (this.wcf) {
      try {
        this.wcf.stopRecvMessage();
        this.wcf.stop();
      } catch (e) {
        // ignore
      }
      this.wcf = null;
      this.isConnected = false;
      this.emit('disconnected');
    }
  }

  /**
   * 检查连接状态
   */
  isReady(): boolean {
    return this.isConnected && this.wcf !== null;
  }

  /**
   * 检查是否登录
   */
  isLoggedIn(): boolean {
    if (!this.isReady()) return false;
    try {
      return this.wcf!.isLogin();
    } catch (error) {
      console.error('Failed to check login status:', error);
      return false;
    }
  }

  /**
   * 获取登录用户信息
   */
  getSelfInfo(): UserInfo | null {
    if (!this.isReady()) return null;
    try {
      return this.wcf!.getUserInfo();
    } catch (error) {
      console.error('Failed to get self info:', error);
      return null;
    }
  }

  /**
   * 获取自己的 wxid
   */
  getSelfWxid(): string | null {
    if (!this.isReady()) return null;
    try {
      return this.wcf!.getSelfWxid();
    } catch (error) {
      console.error('Failed to get self wxid:', error);
      return null;
    }
  }

  /**
   * 获取联系人列表
   */
  getContacts(): Contact[] {
    if (!this.isReady()) return [];
    try {
      return this.wcf!.getContacts();
    } catch (error) {
      console.error('Failed to get contacts:', error);
      return [];
    }
  }

  /**
   * 获取指定联系人信息
   */
  getContactInfo(wxid: string): Contact | null {
    if (!this.isReady()) return null;
    try {
      return this.wcf!.getContactInfo(wxid);
    } catch (error) {
      console.error('Failed to get contact info:', error);
      return null;
    }
  }

  /**
   * 获取群聊列表（从联系人中筛选）
   */
  getChatRooms(): Contact[] {
    const contacts = this.getContacts();
    return contacts.filter(c => c.wxid.endsWith('@chatroom'));
  }

  /**
   * 获取群成员列表（通过数据库查询）
   */
  getChatRoomMembers(roomId: string): string[] {
    if (!this.isReady()) return [];
    try {
      // 通过数据库查询群成员
      const results = this.wcf!.execDbQuery(
        'MicroMsg.db',
        `SELECT RoomData FROM ChatRoom WHERE ChatRoomName = '${roomId}'`
      );

      if (results.length > 0 && results[0].RoomData) {
        // RoomData 是二进制数据，需要解析
        // 这里简化处理，实际需要解析 protobuf
        return [];
      }
      return [];
    } catch (error) {
      console.error('Failed to get chat room members:', error);
      return [];
    }
  }

  /**
   * 发送文本消息
   */
  sendText(receiver: string, content: string, mentions?: string[]): boolean {
    if (!this.isReady()) return false;
    try {
      const result = this.wcf!.sendTxt(content, receiver, mentions);
      return result === 0;
    } catch (error) {
      console.error('Failed to send text:', error);
      return false;
    }
  }

  /**
   * 发送图片
   */
  async sendImage(receiver: string, imagePath: string): Promise<boolean> {
    if (!this.isReady()) return false;
    try {
      const fileBox = FileBox.fromFile(imagePath);
      const result = await this.wcf!.sendImg(fileBox, receiver);
      return result === 0;
    } catch (error) {
      console.error('Failed to send image:', error);
      return false;
    }
  }

  /**
   * 发送文件
   */
  async sendFile(receiver: string, filePath: string): Promise<boolean> {
    if (!this.isReady()) return false;
    try {
      const fileBox = FileBox.fromFile(filePath);
      const result = await this.wcf!.sendFile(fileBox, receiver);
      return result === 0;
    } catch (error) {
      console.error('Failed to send file:', error);
      return false;
    }
  }

  /**
   * 发送表情
   */
  async sendEmotion(receiver: string, emotionPath: string): Promise<boolean> {
    if (!this.isReady()) return false;
    try {
      const fileBox = FileBox.fromFile(emotionPath);
      const result = await this.wcf!.sendEmotion(fileBox, receiver);
      return result === 0;
    } catch (error) {
      console.error('Failed to send emotion:', error);
      return false;
    }
  }

  /**
   * 发送链接卡片消息
   */
  sendRichText(
    receiver: string,
    title: string,
    digest: string,
    url: string,
    thumbUrl?: string,
    name?: string,
    account?: string
  ): boolean {
    if (!this.isReady()) return false;
    try {
      const result = this.wcf!.sendRichText({
        title,
        digest,
        url,
        thumburl: thumbUrl,
        name,
        account,
      }, receiver);
      return result === 0;
    } catch (error) {
      console.error('Failed to send rich text:', error);
      return false;
    }
  }

  /**
   * 拍一拍
   */
  sendPatMsg(roomId: string, wxid: string): boolean {
    if (!this.isReady()) return false;
    try {
      const result = this.wcf!.sendPatMsg(roomId, wxid);
      return result === 1;
    } catch (error) {
      console.error('Failed to send pat msg:', error);
      return false;
    }
  }

  /**
   * 转发消息
   */
  forwardMsg(receiver: string, msgId: string): boolean {
    if (!this.isReady()) return false;
    try {
      const result = this.wcf!.forwardMsg(msgId, receiver);
      return result === 1;
    } catch (error) {
      console.error('Failed to forward message:', error);
      return false;
    }
  }

  /**
   * 撤回消息
   */
  revokeMsg(msgId: string): boolean {
    if (!this.isReady()) return false;
    try {
      const result = this.wcf!.revokeMsg(msgId);
      return result === 1;
    } catch (error) {
      console.error('Failed to revoke message:', error);
      return false;
    }
  }

  /**
   * 接受好友请求
   */
  acceptFriend(v3: string, v4: string, scene: number = 30): boolean {
    if (!this.isReady()) return false;
    try {
      const result = this.wcf!.acceptFriend(v3, v4, scene);
      return result === 1;
    } catch (error) {
      console.error('Failed to accept friend request:', error);
      return false;
    }
  }

  /**
   * 添加群成员
   */
  addRoomMembers(roomId: string, wxids: string[]): boolean {
    if (!this.isReady()) return false;
    try {
      const result = this.wcf!.addRoomMembers(roomId, wxids);
      return result === 1;
    } catch (error) {
      console.error('Failed to add room members:', error);
      return false;
    }
  }

  /**
   * 删除群成员
   */
  delRoomMembers(roomId: string, wxids: string[]): boolean {
    if (!this.isReady()) return false;
    try {
      const result = this.wcf!.delRoomMembers(roomId, wxids);
      return result === 1;
    } catch (error) {
      console.error('Failed to delete room members:', error);
      return false;
    }
  }

  /**
   * 邀请群成员
   */
  inviteRoomMembers(roomId: string, wxids: string[]): boolean {
    if (!this.isReady()) return false;
    try {
      const result = this.wcf!.inviteRoomMembers(roomId, wxids);
      return result === 1;
    } catch (error) {
      console.error('Failed to invite room members:', error);
      return false;
    }
  }

  /**
   * 获取数据库列表
   */
  getDbNames(): string[] {
    if (!this.isReady()) return [];
    try {
      return this.wcf!.getDbNames();
    } catch (error) {
      console.error('Failed to get db names:', error);
      return [];
    }
  }

  /**
   * 获取数据库表
   */
  getDbTables(db: string): DbTable[] {
    if (!this.isReady()) return [];
    try {
      return this.wcf!.getDbTables(db);
    } catch (error) {
      console.error('Failed to get db tables:', error);
      return [];
    }
  }

  /**
   * 执行 SQL 查询
   */
  execDbQuery(db: string, sql: string): Record<string, unknown>[] {
    if (!this.isReady()) return [];
    try {
      return this.wcf!.execDbQuery(db, sql);
    } catch (error) {
      console.error('Failed to exec db query:', error);
      return [];
    }
  }

  /**
   * 刷新朋友圈
   */
  refreshPyq(id: string = '0'): boolean {
    if (!this.isReady()) return false;
    try {
      const result = this.wcf!.refreshPyq(id);
      return result === 1;
    } catch (error) {
      console.error('Failed to refresh pyq:', error);
      return false;
    }
  }

  /**
   * 下载附件（图片、视频、文件）
   */
  downloadAttach(msgId: string, thumb?: string, extra?: string): boolean {
    if (!this.isReady()) return false;
    try {
      const result = this.wcf!.downloadAttach(msgId, thumb, extra);
      return result === 0;
    } catch (error) {
      console.error('Failed to download attach:', error);
      return false;
    }
  }

  /**
   * 获取语音消息
   */
  getAudioMsg(msgId: string, dir: string): string | null {
    if (!this.isReady()) return null;
    try {
      return this.wcf!.getAudioMsg(msgId, dir);
    } catch (error) {
      console.error('Failed to get audio msg:', error);
      return null;
    }
  }

  /**
   * 获取消息类型映射
   */
  getMsgTypes(): Map<number, string> | null {
    if (!this.isReady()) return null;
    try {
      return this.wcf!.getMsgTypes();
    } catch (error) {
      console.error('Failed to get msg types:', error);
      return null;
    }
  }

  /**
   * 设置消息回调
   */
  onMessage(callback: (msg: WxMessage) => void): void {
    this.messageCallback = callback;
  }

  /**
   * 解析消息
   */
  private parseMessage(rawMsg: any): WxMessage {
    return {
      id: rawMsg.id || '',
      type: rawMsg.type || WxMsgType.TEXT,
      sender: rawMsg.sender || '',
      roomId: rawMsg.roomid || '',
      content: rawMsg.content || '',
      timestamp: rawMsg.ts || Date.now(),
      isSelf: rawMsg.is_self || false,
      isGroup: rawMsg.is_group || false,
      xml: rawMsg.xml || '',
      extra: rawMsg.extra || '',
    };
  }
}

// 单例实例
let clientInstance: WeChatFerryClient | null = null;

export function getWeChatClient(): WeChatFerryClient {
  if (!clientInstance) {
    clientInstance = new WeChatFerryClient();
  }
  return clientInstance;
}
