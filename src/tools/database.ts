/**
 * 数据库查询工具
 * 用于高级操作，可直接查询微信本地数据库
 */

import { z } from 'zod';
import { getWeChatClient } from '../wechat-client.js';

// 获取数据库列表
export const getDbNamesSchema = {};

export async function getDbNamesHandler() {
  const client = getWeChatClient();
  const dbs = client.getDbNames();
  return {
    success: true,
    count: dbs.length,
    data: dbs,
  };
}

// 获取数据库表
export const getDbTablesSchema = {
  db: z.string().describe('数据库名称（如 MicroMsg.db, MSG0.db 等）'),
};

export async function getDbTablesHandler(params: { db: string }) {
  const client = getWeChatClient();
  const tables = client.getDbTables(params.db);
  return {
    success: true,
    count: tables.length,
    data: tables,
  };
}

// 执行 SQL 查询
export const execDbQuerySchema = {
  db: z.string().describe('数据库名称'),
  sql: z.string().describe('SQL 查询语句（仅支持 SELECT）'),
};

export async function execDbQueryHandler(params: { db: string; sql: string }) {
  // 安全检查：只允许 SELECT 查询
  const sqlLower = params.sql.trim().toLowerCase();
  if (!sqlLower.startsWith('select')) {
    return {
      success: false,
      message: '安全限制：只允许执行 SELECT 查询',
    };
  }

  // 禁止危险关键字
  const dangerousKeywords = ['drop', 'delete', 'update', 'insert', 'alter', 'create', 'truncate'];
  for (const keyword of dangerousKeywords) {
    if (sqlLower.includes(keyword)) {
      return {
        success: false,
        message: `安全限制：禁止使用 ${keyword.toUpperCase()} 语句`,
      };
    }
  }

  const client = getWeChatClient();
  const results = client.execDbQuery(params.db, params.sql);
  return {
    success: true,
    count: results.length,
    data: results,
  };
}

// 获取消息类型映射
export const getMsgTypesSchema = {};

export async function getMsgTypesHandler() {
  const client = getWeChatClient();
  const types = client.getMsgTypes();
  if (!types) {
    return {
      success: false,
      message: '获取消息类型失败',
    };
  }

  // 将 Map 转换为对象
  const typesObj: Record<number, string> = {};
  types.forEach((value, key) => {
    typesObj[key] = value;
  });

  return {
    success: true,
    data: typesObj,
  };
}

// 工具定义
export const databaseToolDefinitions = [
  {
    name: 'get_db_names',
    description: '获取微信本地数据库列表',
    schema: getDbNamesSchema,
    handler: getDbNamesHandler,
  },
  {
    name: 'get_db_tables',
    description: '获取指定数据库的表列表和表结构',
    schema: getDbTablesSchema,
    handler: getDbTablesHandler,
  },
  {
    name: 'exec_db_query',
    description: '在微信数据库中执行 SQL 查询（只读操作，仅支持 SELECT）',
    schema: execDbQuerySchema,
    handler: execDbQueryHandler,
  },
  {
    name: 'get_msg_types',
    description: '获取消息类型编号与名称的映射表',
    schema: getMsgTypesSchema,
    handler: getMsgTypesHandler,
  },
];
