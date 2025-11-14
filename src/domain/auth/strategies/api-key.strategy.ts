import { Strategy } from 'passport-custom';
import { PassportStrategy } from '@nestjs/passport';
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { AuthService } from '../auth.service';
import { AuthRepresentation } from '../../../core/types/models/auth.representation';
import { API_KEY_TYPE } from '../../../core/types/enums';

@Injectable()
export class ApiKeyStrategy extends PassportStrategy(Strategy, 'api-key') {
  static key = 'api-key';

  constructor(private authService: AuthService) {
    super();
  }

  async validate(req: any): Promise<AuthRepresentation> {
    console.log('Request', req.headers);
    const apiKey = req.headers['x-api-key'];

    if (!apiKey) {
      throw new UnauthorizedException(`API key not found!`);
    }

    const userInfo = await this.authService.getApiUserInfo(apiKey);

    if (!userInfo) {
      throw new UnauthorizedException(`Invalid API key!!!`);
    }

    return {
      ...userInfo,
      useTestEnvironment:
        userInfo.context && userInfo.context.type === API_KEY_TYPE.LIVE
          ? false
          : true,
    };
  }
}
