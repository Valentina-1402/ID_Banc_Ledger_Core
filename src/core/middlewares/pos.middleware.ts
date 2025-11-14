import {
  Inject,
  Injectable,
  NestMiddleware,
  UnauthorizedException,
} from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { PosTerminalRepository } from '../database/repositories/pos-terminal.repo';
import { APP_REPOSITORIES } from '../constants';
import { AppInputException } from '../exceptions';
import { MiddlewareCommon } from './common';

@Injectable()
export class PosMiddleware implements NestMiddleware {
  constructor(
    @Inject(APP_REPOSITORIES.POS_TERMINAL)
    private readonly posTerminalRepo: PosTerminalRepository,
  ) {}
  async use(req: Request, res: Response, next: NextFunction): Promise<void> {
    const commonMidleWare = new MiddlewareCommon();
    try {
      const posKey = req.headers['x-pos-key'];
      const bearerToken = req.headers.authorization;

      if (!posKey && !bearerToken) {
        throw new AppInputException(
          'One of Bearer or POS token is required supplied!!!',
        );
      }

      if (posKey) {
        try {
          const posData = await commonMidleWare.verifyPosToken({
            token: <string>posKey,
            posTerminalRepo: this.posTerminalRepo,
          });

          console.log(posData);
        } catch (e) {
          console.log(e);
          throw new UnauthorizedException(`Invalid POS token!: ${e.message}`);
        }

        next();
      } else {
        await commonMidleWare.AdminAuthUse(req, res, next);
      }
    } catch (error) {
      console.log(error);
      throw new UnauthorizedException(error.message);
    }
  }
}
