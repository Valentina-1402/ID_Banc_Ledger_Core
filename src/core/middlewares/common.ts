import { UnauthorizedException } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { jwtConstants } from '../../domain/auth/constants';
import { API_KEY_TYPE, USER_TYPE } from '../types/enums';
import { AuthRepresentation } from '../types/models/auth.representation';
import * as jwt from 'jsonwebtoken';
import { getApiKeyInfo } from '../utils/api-key';
import { AppInputException } from '../exceptions';
import { PosTerminalRepository } from '../database/repositories/pos-terminal.repo';
import * as bcrypt from 'bcryptjs';

export class MiddlewareCommon {
  async AuthUse(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      let authUser: AuthRepresentation;

      const bearerToken = req.headers.authorization;
      const apiKey = req.headers['x-api-key'];

      if (bearerToken) {
        try {
          const jwtToken = bearerToken.split(' ')[1] ?? '';
          authUser = await this.jwtAuth(jwtToken);
        } catch (e) {
          throw new UnauthorizedException(`Invalid Auth token!`);
        }
      } else if (apiKey) {
        authUser = await this.apiKeyAuth(apiKey as string);
      } else {
        throw new UnauthorizedException(`No Authentication found!`);
      }

      req.user = authUser;
      next();
    } catch (error) {
      console.log(error);
      throw new UnauthorizedException(error.message);
    }
  }

  async AdminAuthUse(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    const bearerToken = req.headers.authorization?.split(' ')[1];
    if (!bearerToken)
      throw new UnauthorizedException('not authorized, contact admin');
    const user = await this.adminJwtAuth(bearerToken);

    if (user.type !== USER_TYPE.SUPER_ADMIN && user.type !== USER_TYPE.ADMIN) {
      throw new UnauthorizedException('not authorized, only admin');
    }
    req.user = user;

    next();
  }

  async verifyPosToken(params: {
    token: string;
    posTerminalRepo: PosTerminalRepository;
  }): Promise<{
    posProfileId: string;
  }> {
    return new Promise(async (resolve, reject) => {
      const splittedKey = params.token.split('___');

      if (splittedKey.length != 2) {
        return reject(new AppInputException('Invalid POS key'));
      }
      const terminalId = splittedKey[0];
      const pin = splittedKey[1];

      const pos = await params.posTerminalRepo.findOne({
        where: {
          terminalId,
        },
      });

      if (!pos) {
        return reject(new AppInputException('Invalid POS Terminal'));
      }

      if (!pos.terminalPin) {
        return reject(new AppInputException('POS does not have a pin!!!'));
      }

      if (!pos.posProfileId) {
        return reject(new AppInputException('POS not assigned!!!'));
      }

      const isValidPin = bcrypt.compareSync(pin, pos.terminalPin);

      if (!isValidPin) {
        return reject(new AppInputException('POS pin is invalid'));
      }

      resolve({
        posProfileId: pos.posProfileId,
      });
    });
  }

  async jwtAuth(token: string): Promise<AuthRepresentation> {
    const decodedToken = await this.verifyToken(token);
    return {
      userId: decodedToken.sub,
      userName: decodedToken.username,
      type: decodedToken.type,
      useTestEnvironment: false,
    };
  }

  protected async adminJwtAuth(
    token: string,
  ): Promise<Partial<AuthRepresentation>> {
    const decodedToken = await this.adminVerifyToken(token);
    return {
      userId: decodedToken.sub,
      type: decodedToken.type,
      useTestEnvironment: false,
    };
  }

  private async adminVerifyToken(token: string): Promise<{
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

  async apiKeyAuth(apiKey: string): Promise<AuthRepresentation> {
    const apiKeyInfo = await getApiKeyInfo(apiKey);

    if (!apiKeyInfo) {
      throw new UnauthorizedException(`Invalid API key!!!`);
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
    type: string;
    role: string;
  }> {
    return new Promise((resolve, reject) => {
      jwt.verify(token, jwtConstants.secret, (errors: any, decoded: any) => {
        if (errors) reject(errors);
        resolve(
          <
            {
              exp: number;
              iat: number;
              username: string;
              type: string;
              sub: string;
              role: string;
            }
          >decoded,
        );
      });
    });
  }
}
