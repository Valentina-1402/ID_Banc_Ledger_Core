import { Module } from '@nestjs/common';
import { AuthService } from './auth.service';
import { UserModule } from '../user/user.module';
import { PassportModule } from '@nestjs/passport';
import { JwtModule } from '@nestjs/jwt';
import { jwtConstants } from './constants';
import { AuthController } from './auth.controller';
import { NotificationModule } from '../notification/notification.module';
import { LocalStrategy } from './strategies/local.strategy';
import { JwtStrategy } from './strategies/jwt.strategy';
import { GoogleStrategy } from './strategies/google.strategy';
import { ApiKeyStrategy } from './strategies/api-key.strategy';
import { ApiKeyModule } from '../api-key/api-key.module';
import { CacheModule } from '@nestjs/cache-manager';
import { SupabaseFileUploadService } from 'src/core/services/supabase-file-upload.service';
import { SmsService } from '../notification/sms/sms.service';
import { AuthenticatorService } from './authenticator/authenticator.service';
import { AuthenticatorController } from './authenticator/authenticator.controller';

@Module({
  imports: [
    UserModule,
    PassportModule,
    NotificationModule,
    JwtModule.register({
      secret: jwtConstants.secret, // TODO: put this in env file
      signOptions: { expiresIn: '7d' },
    }),
    ApiKeyModule,
    CacheModule.register(),
  ],
  exports: [AuthService],
  providers: [
    AuthService,
    LocalStrategy,
    JwtStrategy,
    GoogleStrategy,
    ApiKeyStrategy,
    SupabaseFileUploadService,
    SmsService,
    AuthenticatorService,
  ],
  controllers: [AuthController, AuthenticatorController],
})
export class AuthModule {}
