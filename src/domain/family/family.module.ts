import { Module } from '@nestjs/common';
import { UserModule } from '../user/user.module';
import { FamilyProvider } from './family.provider';
import { FamilyController } from './family.controller';
import { DatabaseModule } from 'src/core/database/database.module';

@Module({
  imports: [DatabaseModule, UserModule],
  exports: [...FamilyProvider],
  providers: [...FamilyProvider],
  controllers: [FamilyController],
})
export class FamilyModule {}
