import {
  Injectable,
  NestMiddleware,
  UnauthorizedException,
} from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { jwtConstants } from '../../domain/auth/constants';
import { AuthRepresentation } from '../types/models/auth.representation';
import * as jwt from 'jsonwebtoken';
import { USER_TYPE } from '../types/enums';

@Injectable()
export class AdminAuthMiddleware implements NestMiddleware {
  async use(req: Request, res: Response, next: NextFunction): Promise<void> {
    const bearerToken = req.headers.authorization?.split(' ')[1];
    if (!bearerToken)
      throw new UnauthorizedException('not authorized, contact admin');
    const user = await this.jwtAuth(bearerToken);

    if (user.type !== USER_TYPE.SUPER_ADMIN && user.type !== USER_TYPE.ADMIN) {
      throw new UnauthorizedException('not authorized, only admin');
    }
    req.user = user;

    next();
  }

  protected async jwtAuth(token: string): Promise<Partial<AuthRepresentation>> {
    const decodedToken = await this.verifyToken(token);
    return {
      userId: decodedToken.sub,
      type: decodedToken.type,
      useTestEnvironment: false,
    };
  }

  private async verifyToken(token: string): Promise<{
    exp: number;
    iat: number;
    sub: string;
    username: string;
    type: string;
  }> {
    return new Promise((resolve, reject) => {
      jwt.verify(token, jwtConstants.secret, (errors: any, decoded: any) => {
        if (errors) {
          console.log(errors);
          reject(errors);
        }

        resolve(
          <
            {
              exp: number;
              iat: number;
              username: string;
              sub: string;
              type: string;
              useTestEnvironment: boolean;
              email: string;
              userId: string;
            }
          >decoded,
        );
      });
    });
  }
}

export class SuperAdminAuthMiddleware extends AdminAuthMiddleware {
  async use(req: Request, res: Response, next: NextFunction): Promise<void> {
    const bearerToken = req.headers.authorization?.split(' ')[1];
    if (!bearerToken)
      throw new UnauthorizedException('not authorized, contact admin');
    const user = await this.jwtAuth(bearerToken);

    if (user.type !== USER_TYPE.SUPER_ADMIN) {
      throw new UnauthorizedException('not authorized, only super admin');
    }
    req.user = user;

    next();
  }
}
