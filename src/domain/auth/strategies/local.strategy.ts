import { Strategy } from 'passport-local';
import { PassportStrategy } from '@nestjs/passport';
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { AuthService } from '../auth.service';
import { AuthRepresentation } from '../../../core/types/models/auth.representation';

@Injectable()
export class LocalStrategy extends PassportStrategy(Strategy) {
  constructor(private authService: AuthService) {
    super({ usernameField: 'email' });
  }

  async validate(
    emailAddress: string,
    password: string,
  ): Promise<AuthRepresentation> {
    const user = await this.authService.validateUserEmailLogin(
      emailAddress,
      password,
    );
    console.log('User:', user, emailAddress, password);
    if (!user) {
      throw new UnauthorizedException();
    }
    return {
      userId: user.id,
      userName: user.emailAddress,
      useTestEnvironment: false,
    };
  }
}
