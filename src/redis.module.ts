import { Global, Inject, Logger, Module, Provider } from '@nestjs/common';
import { REDIS_CLIENT_DI_TOKEN } from './core/constants';
import { createClient, RedisClientType, RedisModules } from 'redis';
import { redisService } from './core/configs/redis.config';

const providers: Provider[] = [
  {
    provide: REDIS_CLIENT_DI_TOKEN,
    useValue: createClient({ url: redisService.url }),
  },
];

@Global()
@Module({
  exports: providers,
  providers,
})
export class RedisModule {
  private readonly logger = new Logger(RedisModule.name);

  constructor(
    @Inject(REDIS_CLIENT_DI_TOKEN)
    private readonly redis: RedisClientType<RedisModules>,
  ) {}

  async onApplicationShutdown(): Promise<void> {
    if (this.redis.isOpen) {
      this.logger.verbose('Disconnecting from Redis...');
      await this.redis.disconnect();
      this.logger.verbose('Redis connection ended.');
    }
  }

  async onModuleInit(): Promise<void> {
    this.logger.verbose('Connecting to Redis on ...' + redisService.url);
    await this.redis.connect();
    this.logger.verbose('Redis connection established!');
  }
}
