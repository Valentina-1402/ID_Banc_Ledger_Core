import { CACHE_MANAGER } from '@nestjs/cache-manager';
import {
  Inject,
  Injectable,
  InternalServerErrorException,
} from '@nestjs/common';
import { Cache } from 'cache-manager';
import { REDIS_CLIENT_DI_TOKEN } from '../constants';
import { RedisClientType, RedisModules } from 'redis';

@Injectable()
export class CacheService {
  constructor(
    @Inject(CACHE_MANAGER) private cacheManager: Cache,
    @Inject(REDIS_CLIENT_DI_TOKEN)
    private readonly redis: RedisClientType<RedisModules>,
  ) {}

  async set(key: string, value: unknown): Promise<void> {
    try {
      await this.cacheManager.set(`schoolable::${key}`, value);
    } catch (error) {
      throw new InternalServerErrorException();
    }
  }

  async get<T>(key: string): Promise<T | undefined> {
    try {
      const jsonData: string | undefined = await this.cacheManager.get<string>(
        `schoolable::${key}`,
      );
      return jsonData ? JSON.parse(jsonData) : undefined;
    } catch (error) {
      throw new InternalServerErrorException();
    }
  }

  async del(key: string): Promise<void> {
    try {
      await this.cacheManager.del(`schoolable::${key}`);
    } catch (error) {
      throw new InternalServerErrorException();
    }
  }

  async setTransactingItemExpiration(cardId: string): Promise<void> {
    await this.redis.set(cardId, cardId, {
      EX: 60 * 5,
    });
  }

  async transactingItemExists(cardId: string): Promise<boolean> {
    try {
      const cardIdExists = await this.redis.get(cardId);

      if (cardIdExists) return true;

      return false;
    } catch (e) {
      console.log(e);

      throw e;
    }
  }

  async userShouldTransact(itemId: string): Promise<boolean> {
    if (await this.transactingItemExists(itemId)) {
      return false;
    }

    return true;
  }

  async preventUserFromTransactingForAMoment(itemId: string): Promise<void> {
    // add 5min constraint to cards
    await this.setTransactingItemExpiration(itemId);
  }
}
