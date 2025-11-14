import { Module } from '@nestjs/common';
import { userProviders } from './user.provider';
import { UserService } from './user.service';

@Module({
  providers: [...userProviders],
  exports: [UserService],
})
export class UserModule {}
