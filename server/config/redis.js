const { createClient } = require('redis');

const isProduction = process.env.NODE_ENV === 'production';
const redisUrl = process.env.REDIS_URL;

if (isProduction && !redisUrl) {
  throw new Error('REDIS_URL is required in production');
}

const redisClient = redisUrl ? createClient({ url: redisUrl }) : null;

if (redisClient) {
  redisClient.on('error', (error) => {
    console.error('Redis connection error:', error.message);
  });
}

const connectRedis = async () => {
  if (!redisClient || redisClient.isOpen) return;
  await redisClient.connect();
  await redisClient.ping();
};

module.exports = { redisClient, connectRedis };
