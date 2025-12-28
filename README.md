# MCP WeChat

[English](#english) | [中文](#中文)

---

<a name="english"></a>
## English

An AI agent service for operating WeChat through MCP (Model Context Protocol). Built on [WeChatFerry](https://github.com/lich0821/WeChatFerry).

### Features

#### Messaging
- Send text messages (with @mentions support)
- Send images, files, and emotions
- Send link cards
- Forward and revoke messages
- Download attachments and voice messages
- "Pat" (nudge) feature

#### Contact Management
- Get contact list
- Get contact details
- Accept friend requests

#### Group Chat Management
- Get chat room list
- Add members (for groups under 40 members)
- Invite members (for groups over 40 members)
- Remove members

#### Moments
- Refresh Moments (content returned via message callback)

#### Database Query
- Query WeChat local database (read-only)
- Get message type mappings

### Prerequisites

1. **Windows OS**: WeChatFerry only supports Windows
2. **PC WeChat**: Version **3.9.12.17** required
3. **Node.js**: >= 18.0.0

### Installation

```bash
# Clone the project
git clone <repo-url>
cd mcpwechat

# Install dependencies
npm install

# Build
npm run build
```

### Configure Claude Desktop

Add to Claude Desktop configuration file:

**Windows**: `%APPDATA%\Claude\claude_desktop_config.json`

```json
{
  "mcpServers": {
    "wechat": {
      "command": "node",
      "args": ["<path-to-project>/dist/index.js"]
    }
  }
}
```

### Usage

1. Launch PC WeChat (version 3.9.12.17) and login
2. Restart Claude Desktop
3. Use WeChat features in your conversation

#### Example Conversations

```
User: Show me my contact list
Claude: [Calls get_contacts tool]

User: Send "Hello" to John
Claude: [Calls get_contacts to find John's wxid, then calls send_text]

User: Show recent messages
Claude: [Calls get_message_history tool]

User: Pat Mike in the group
Claude: [Calls get_chat_rooms to find the group, then calls send_pat]
```

### Available Tools

#### Message Tools
| Tool | Description |
|------|-------------|
| `send_text` | Send text message (supports @mentions) |
| `send_image` | Send image |
| `send_file` | Send file |
| `send_emotion` | Send emotion/sticker |
| `send_link` | Send link card |
| `send_pat` | Pat a group member |
| `forward_message` | Forward message |
| `revoke_message` | Revoke message |
| `download_attachment` | Download attachment |
| `get_audio_msg` | Get voice message as MP3 |

#### Contact Tools
| Tool | Description |
|------|-------------|
| `get_self_info` | Get current user info |
| `get_contacts` | Get contact list |
| `get_contact_info` | Get contact details |
| `get_chat_rooms` | Get chat room list |
| `get_chat_room_members` | Get chat room members |
| `accept_friend_request` | Accept friend request |
| `add_room_members` | Add room members (groups < 40) |
| `invite_room_members` | Invite room members (groups >= 40) |
| `del_room_members` | Remove room members |

#### Moments Tools
| Tool | Description |
|------|-------------|
| `refresh_pyq` | Refresh Moments |

#### Database Tools
| Tool | Description |
|------|-------------|
| `get_db_names` | Get database list |
| `get_db_tables` | Get database tables |
| `exec_db_query` | Execute SQL query (read-only) |
| `get_msg_types` | Get message type mappings |

#### Other Tools
| Tool | Description |
|------|-------------|
| `get_message_history` | Get message history |
| `get_message_stats` | Get message statistics |
| `check_connection` | Check connection status |

### Development

```bash
# Watch mode
npm run dev

# Debug with MCP Inspector
npm run inspector
```

### Important Notes

1. **WeChat Version**: Must use WeChat 3.9.12.17
2. **Login Required**: Please login to WeChat before use
3. **Educational Only**: This project is for learning and research only
4. **Compliance**: Do not use for activities violating WeChat's terms of service
5. **Windows Only**: Currently only supports Windows

### Troubleshooting

#### Connection Failed
- Check if WeChat version is 3.9.12.17
- Ensure WeChat is logged in
- Confirm running on Windows

#### Message Send Failed
- Verify wxid is correct
- Confirm contact/group exists
- Check error logs

#### Group Operation Failed
- Add members: Use `add_room_members` for groups < 40, `invite_room_members` for groups >= 40
- Remove members: Requires group owner or admin privileges

### Related Links

- [WeChatFerry](https://github.com/lich0821/WeChatFerry) - WeChat robot framework
- [@wechatferry/core](https://www.npmjs.com/package/@wechatferry/core) - Node.js client
- [MCP SDK](https://github.com/modelcontextprotocol/typescript-sdk) - Model Context Protocol SDK

### License

MIT

---

<a name="中文"></a>
## 中文

通过 MCP (Model Context Protocol) 协议操作微信的智能体服务。基于 [WeChatFerry](https://github.com/lich0821/WeChatFerry) 实现。

### 功能特性

#### 消息功能
- 发送文本消息（支持@群成员）
- 发送图片、文件、表情
- 发送链接卡片
- 转发消息、撤回消息
- 下载附件、获取语音消息
- 拍一拍功能

#### 联系人管理
- 获取联系人列表
- 获取联系人详细信息
- 接受好友请求

#### 群聊管理
- 获取群聊列表
- 添加群成员（40人以下群直接添加）
- 邀请群成员（40人以上群发送邀请）
- 移出群成员

#### 朋友圈
- 刷新朋友圈（内容通过消息回调返回）

#### 数据库查询
- 查询微信本地数据库（只读）
- 获取消息类型映射

### 前置要求

1. **Windows 系统**：WeChatFerry 仅支持 Windows
2. **PC 微信**：需要安装特定版本的微信 (**3.9.12.17**)
3. **Node.js**：>= 18.0.0

### 安装

```bash
# 克隆项目
git clone <repo-url>
cd mcpwechat

# 安装依赖
npm install

# 构建项目
npm run build
```

### 配置 Claude Desktop

在 Claude Desktop 的配置文件中添加：

**Windows**: `%APPDATA%\Claude\claude_desktop_config.json`

```json
{
  "mcpServers": {
    "wechat": {
      "command": "node",
      "args": ["<项目路径>/dist/index.js"]
    }
  }
}
```

### 使用方法

1. 启动 PC 微信 (版本 3.9.12.17) 并登录
2. 重启 Claude Desktop
3. 在对话中使用微信相关功能

#### 示例对话

```
用户: 帮我查看联系人列表
Claude: [调用 get_contacts 工具]

用户: 给张三发消息说"你好"
Claude: [调用 get_contacts 找到张三的 wxid，然后调用 send_text 发送消息]

用户: 查看最近收到的消息
Claude: [调用 get_message_history 工具]

用户: 在群里拍一拍李四
Claude: [调用 get_chat_rooms 找到群，调用 send_pat 拍一拍]
```

### 可用工具列表

#### 消息工具
| 工具名称 | 描述 |
|---------|------|
| `send_text` | 发送文本消息（支持@群成员） |
| `send_image` | 发送图片 |
| `send_file` | 发送文件 |
| `send_emotion` | 发送表情 |
| `send_link` | 发送链接卡片 |
| `send_pat` | 拍一拍群友 |
| `forward_message` | 转发消息 |
| `revoke_message` | 撤回消息 |
| `download_attachment` | 下载附件 |
| `get_audio_msg` | 获取语音消息并转 MP3 |

#### 联系人工具
| 工具名称 | 描述 |
|---------|------|
| `get_self_info` | 获取当前用户信息 |
| `get_contacts` | 获取联系人列表 |
| `get_contact_info` | 获取联系人详情 |
| `get_chat_rooms` | 获取群聊列表 |
| `get_chat_room_members` | 获取群成员 |
| `accept_friend_request` | 接受好友请求 |
| `add_room_members` | 添加群成员（40人以下群） |
| `invite_room_members` | 邀请群成员（40人以上群） |
| `del_room_members` | 移出群成员 |

#### 朋友圈工具
| 工具名称 | 描述 |
|---------|------|
| `refresh_pyq` | 刷新朋友圈 |

#### 数据库工具
| 工具名称 | 描述 |
|---------|------|
| `get_db_names` | 获取数据库列表 |
| `get_db_tables` | 获取数据库表 |
| `exec_db_query` | 执行 SQL 查询（只读） |
| `get_msg_types` | 获取消息类型映射 |

#### 其他工具
| 工具名称 | 描述 |
|---------|------|
| `get_message_history` | 获取消息历史 |
| `get_message_stats` | 获取消息统计 |
| `check_connection` | 检查连接状态 |

### 开发

```bash
# 监听模式开发
npm run dev

# 使用 MCP Inspector 调试
npm run inspector
```

### 注意事项

1. **微信版本**：必须使用微信 3.9.12.17 版本
2. **登录状态**：使用前请先登录微信
3. **仅限学习**：本项目仅供学习研究使用
4. **合规使用**：请勿用于违反微信使用协议的行为
5. **Windows Only**：目前仅支持 Windows 系统

### 常见问题

#### 连接失败
- 检查微信版本是否为 3.9.12.17
- 确保微信已登录
- 确认在 Windows 系统上运行

#### 消息发送失败
- 检查 wxid 是否正确
- 确认联系人/群聊存在
- 查看日志中的错误信息

#### 群操作失败
- 添加成员：40人以下群使用 `add_room_members`，40人以上使用 `invite_room_members`
- 移出成员：需要群主或管理员权限

### 相关链接

- [WeChatFerry](https://github.com/lich0821/WeChatFerry) - 微信机器人底层框架
- [@wechatferry/core](https://www.npmjs.com/package/@wechatferry/core) - Node.js 客户端
- [MCP SDK](https://github.com/modelcontextprotocol/typescript-sdk) - Model Context Protocol SDK

### 许可证

MIT
