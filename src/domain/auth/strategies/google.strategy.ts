import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy, VerifyCallback } from 'passport-google-oauth2';
import { AppInputException } from '../../../core/exceptions';
import { UserService } from '../../user/user.service';

@Injectable()
export class GoogleStrategy extends PassportStrategy(Strategy, 'google') {
  constructor(private readonly userService: UserService) {
    super({
      clientID: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      callbackURL: process.env.GOOGLE_CALLBACK_URL,
      scope: ['profile', 'email'],
    });
  }

  async validate(
    _accessToken: string,
    _refreshToken: string,
    profile: any,
    done: VerifyCallback,
  ): Promise<any> {
    const { id, name, emails, photos } = profile;

    // TODO: verify that user exist or not
    // if exist, login user
    // else register user

    const u = await this.userService.findByEmail(emails[0].value);

    if (!u) {
      // TODO: create user here
      throw new AppInputException('User not yet Registered!');
    }

    const user = {
      provider: 'google',
      providerId: id,
      email: emails[0].value,
      userName: emails[0].value,
      userId: u.id,
      name: `${name.givenName} ${name.familyName}`,
      picture: photos[0].value,
    };

    console.log('User:', user);

    done(null, user);
  }
}
