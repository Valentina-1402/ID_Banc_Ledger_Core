import { MiddlewareConsumer, Module, forwardRef } from '@nestjs/common';
import { CardsController } from './cards.controller';
import { CardsService } from './cards.service';
import { AuthMiddleware } from 'src/core/middlewares/auth.middleware';
import { NfcCardsService } from './nfc.service';
import { WalletModule } from '../wallet/wallet.module';

@Module({
  imports: [forwardRef(() => WalletModule)],
  controllers: [CardsController],
  providers: [NfcCardsService, CardsService],
  exports: [NfcCardsService],
})
export class CardsModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(AuthMiddleware).forRoutes('cards');
  }
}
