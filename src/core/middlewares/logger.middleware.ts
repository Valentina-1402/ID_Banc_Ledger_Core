import {
  Injectable,
  NestMiddleware,
  UnauthorizedException,
} from '@nestjs/common';
import { Response, NextFunction } from 'express';
import {
  AuthRepresentation,
  RequestWithOrganizationUser,
} from '../types/models/auth.representation';
import { jwtConstants } from '../../domain/auth/constants';
import * as jwt from 'jsonwebtoken';
import { getApiKeyInfo } from '../utils/api-key';
import { API_KEY_TYPE } from '../types/enums';

@Injectable()
export class LoggingMiddleware implements NestMiddleware {
  async use(
    req: RequestWithOrganizationUser,
    res: Response,
    next: NextFunction,
  ) {
    const bearerToken = req.headers.authorization;
    const apiKey = req.headers['x-api-key'];
    // const organizationToken: string = req.headers[
    //   'x-organization-token'
    // ] as string;
    // const method = req.method;
    // const url = req.originalUrl;
    // const body = req.body;
    // const headers = req.headers;
    next();
    // const organization = await this.verifyOrgToken(organizationToken);
    let user: AuthRepresentation | null;

    if (bearerToken) {
      const jwtToken = bearerToken.split(' ')[1] ?? '';
      user = await this.jwtAuth(jwtToken);
    } else if (apiKey) {
      user = await this.apiKeyAuth(apiKey as string);
    } else {
      user = null;
    }

    // const apiCall = {
    //   method,
    //   url,
    //   timestamp: new Date(),
    //   body,
    //   headers,
    //   organizationId: organization ? organization.organizationId : null,
    //   ownerId: user ? user.userId : null,
    // };

    // if (url !== '/activities') {
    //   ApiCallModel.create(apiCall)
    //     .then(() => {
    //       console.log('API call recorded:');
    //     })
    //     .catch((err) => {
    //       console.error('Error recording API call:>>> ', err.message);
    //     });
    // }
  }

  private async jwtAuth(token: string): Promise<AuthRepresentation> {
    try {
      const decodedToken = await this.verifyToken(token);
      return {
        userId: decodedToken.sub,
        userName: decodedToken.username,
        useTestEnvironment: false,
      };
    } catch (error) {
      return error.message;
    }
  }

  private async apiKeyAuth(apiKey: string): Promise<AuthRepresentation | null> {
    const apiKeyInfo = await getApiKeyInfo(apiKey);

    if (!apiKeyInfo) {
      return null;
    }

    const userInfo = {
      userId: apiKeyInfo.organizationOwnerId,
      userName: apiKeyInfo.ownerEmail,
      context: apiKeyInfo,
    };

    return {
      ...userInfo,
      useTestEnvironment:
        userInfo.context && userInfo.context.type === API_KEY_TYPE.LIVE
          ? false
          : true,
    };
  }

  private async verifyToken(token: string): Promise<{
    exp: number;
    iat: number;
    sub: string;
    username: string;
    role: string;
  }> {
    return new Promise((resolve, reject) => {
      jwt.verify(token, jwtConstants.secret, (errors: any, decoded: any) => {
        resolve(
          <
            {
              exp: number;
              iat: number;
              username: string;
              sub: string;
              role: string;
            }
          >decoded,
        );
      });
    });
  }

  private async verifyOrgToken(token: string): Promise<{
    exp: number;
    iat: number;
    organizationId: string;
    organizationEmail: string;
    isVerified: boolean;
  }> {
    return new Promise((resolve, reject) => {
      jwt.verify(token, jwtConstants.secret, (errors: any, decoded: any) => {
        resolve(
          <
            {
              exp: number;
              iat: number;
              organizationId: string;
              organizationEmail: string;
              isVerified: boolean;
            }
          >decoded,
        );
      });
    });
  }
}
