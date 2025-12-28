/**
 * 工具导出索引
 */

export { messageToolDefinitions } from './message.js';
export { contactToolDefinitions } from './contact.js';
export { momentsToolDefinitions } from './moments.js';
export { databaseToolDefinitions } from './database.js';

import { messageToolDefinitions } from './message.js';
import { contactToolDefinitions } from './contact.js';
import { momentsToolDefinitions } from './moments.js';
import { databaseToolDefinitions } from './database.js';

// 所有工具定义集合
export const allToolDefinitions = [
  ...messageToolDefinitions,
  ...contactToolDefinitions,
  ...momentsToolDefinitions,
  ...databaseToolDefinitions,
];
