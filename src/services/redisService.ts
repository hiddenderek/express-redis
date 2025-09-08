import { createClient, RedisClientType as RedisClient, RedisClientOptions } from 'redis';

export interface RedisPoolOptions {
  url?: string;
  poolSize?: number;
  connectTimeout?: number;
  commandTimeout?: number;
  retryDelayOnFailover?: number;
  maxRetriesPerRequest?: number;
  lazyConnect?: boolean;
}

let pool: RedisClient;

class RedisService {
  private options: Required<RedisPoolOptions>;

  constructor() {
    this.options = {
      url: process.env.REDIS_URL || 'redis://localhost:6379',
      poolSize: Number(process.env.REDIS_POOLSIZE || 10),
      connectTimeout: Number(process.env.REDIS_CONNECTTIMEOUT || 10000),
      commandTimeout: Number(process.env.REDIS_COMMANDTIMEOUT || 5000),
      retryDelayOnFailover: Number(process.env.REDIS_RETRYDELAYONFAILOVER || 1000),
      maxRetriesPerRequest: Number(process.env.REDIS_MAXRETRIESPERREQUEST || 3),
      lazyConnect: Boolean(process.env.REDIS_LAZYCONNECT || false)
    };

    const clientOptions: RedisClientOptions = {
      url: this.options.url,
      socket: {
        connectTimeout: this.options.connectTimeout,
        reconnectStrategy: (retries) => {
          if (retries > this.options.maxRetriesPerRequest) {
            console.error(`Max Redis reconnection attempts (${this.options.maxRetriesPerRequest}) reached`);
            return false;
          }
          console.log(`Redis reconnection attempt ${retries}`);
          return Math.min(retries * this.options.retryDelayOnFailover, 3000);
        }
      },
      isolationPoolOptions: {
        min: 1,
        max: this.options.poolSize
      }
    };

    pool = createClient(clientOptions) as RedisClient;
  }

  async connect(): Promise<void> {
    try {
      if (!pool.isOpen) {
        await pool.connect();
        console.log('🏊 Connected to Redis with built-in connection pooling');
      }
    } catch (error) {
      console.error('Failed to connect to Redis:', error);
      throw error;
    }
  }

  async disconnect(): Promise<void> {
    try {
      if (pool.isOpen) {
        await pool.disconnect();
        console.log('✅ Redis disconnected');
      }
    } catch (error) {
      console.error('Error disconnecting from Redis:', error);
    }
  }

  async get(key: string): Promise<string | null> {
    try {
      return await pool.get(key);
    } catch (error) {
      console.error(`Error getting key ${key}:`, error);
      throw error;
    }
  }

  async set(key: string, value: string, ttl?: number): Promise<void> {
    try {
      if (ttl) {
        await pool.setEx(key, ttl, value);
      } else {
        await pool.set(key, value);
      }
    } catch (error) {
      console.error(`Error setting key ${key}:`, error);
      throw error;
    }
  }

  async update(key: string, value: string, ttl?: number): Promise<void> {
    return this.set(key, value, ttl);
  }

  // DELETE method
  async delete(key: string): Promise<number> {
    try {
      return await pool.del(key);
    } catch (error) {
      console.error(`Error deleting key ${key}:`, error);
      throw error;
    }
  }

  async exists(key: string): Promise<boolean> {
    try {
      const result = await pool.exists(key);
      return result === 1;
    } catch (error) {
      console.error(`Error checking existence of key ${key}:`, error);
      throw error;
    }
  }

  async getJSON<T>(key: string): Promise<T | null> {
    try {
      const value = await this.get(key);
      console.log(value)
      return value ? JSON.parse(value) : null;
    } catch (error) {
      console.error(`Error getting JSON for key ${key}:`, error);
      throw error;
    }
  }

  async setJSON<T>(key: string, value: T, ttl?: number): Promise<void> {
    try {
      const jsonString = JSON.stringify(value);
      await this.set(key, jsonString, ttl);
    } catch (error) {
      console.error(`Error setting JSON for key ${key}:`, error);
      throw error;
    }
  }

  async getKeys(pattern: string = '*'): Promise<string[]> {
    try {
      return await pool.keys(pattern);
    } catch (error) {
      console.error(`Error getting keys with pattern ${pattern}:`, error);
      throw error;
    }
  }
}

export default RedisService;  