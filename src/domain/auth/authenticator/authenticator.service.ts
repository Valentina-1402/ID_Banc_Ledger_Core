import { Inject, Injectable } from '@nestjs/common';
import { APP_REPOSITORIES } from 'src/core/constants';
import { UserRepository } from 'src/core/database/repositories/user.repo';
import { Register2FADto, Verify2FADto } from '../auth.dto';
import { AppInputException } from 'src/core/exceptions';
import QRCode from 'qrcode';
import * as OTPAuth from 'otpauth';

@Injectable()
export class AuthenticatorService {
  constructor(
    @Inject(APP_REPOSITORIES.USER)
    private readonly userRepo: UserRepository,
  ) {}

  async register2FA(params: Register2FADto) {
    const user = await this.userRepo.findByPk(params.userId);
    if (!user) throw new AppInputException('User does not exists.');

    const secret = new OTPAuth.Secret({ size: 20 });

    const totp = new OTPAuth.TOTP({
      issuer: 'IDBANC',
      label: `${user.id}`,
      algorithm: 'SHA1',
      digits: 6,
      period: 30,
      secret,
    });

    const uri = OTPAuth.URI.stringify(totp);

    const dataUrl = await QRCode.toDataURL(uri);

    const secretKey = secret.base32;
    user.twoFactorKey = secretKey;
    await user.save();

    return { dataUrl };
  }

  async verify2FA(params: Verify2FADto) {
    const user = await this.userRepo.findByPk(params.userId);
    if (!user) throw new AppInputException('User does not exists.');

    if (user.twoFactorKey == null)
      throw new AppInputException(
        'Two Factor Secret Key missing. Please register your account.',
      );

    const totp = new OTPAuth.TOTP({
      issuer: 'IDBANC',
      label: `${user.id}`,
      algorithm: 'SHA1',
      digits: 6,
      period: 30,
      secret: user.twoFactorKey,
    });

    const delta = totp.validate({ token: params.token, window: 1 });
    return {
      validated: delta == null ? false : true,
    };
  }
}
