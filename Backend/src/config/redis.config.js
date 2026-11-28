// src/config/redis.config.js
import 'dotenv/config';

import Redis from 'ioredis';

const redisUrl = process.env.REDIS_URL || "redis://127.0.0.1:6379";

export const connection = new Redis(redisUrl, {
  maxRetriesPerRequest: 3,
  enableReadyCheck: true,
  lazyConnect: true,
});

connection.on('connect', () => {
  console.log('✅ Redis Connected successfully...');
});

connection.on('error', (err) => {
  console.error('❌ Redis connection Error:', err.message);
});

export default Redis;
