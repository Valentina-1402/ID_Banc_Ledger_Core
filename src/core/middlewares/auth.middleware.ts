import { Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { MiddlewareCommon } from './common';

@Injectable()
export class AuthMiddleware implements NestMiddleware {
  async use(req: Request, res: Response, next: NextFunction): Promise<void> {
    const commonMiddleWare = new MiddlewareCommon();
    commonMiddleWare.AuthUse(req, res, next);
  }
}
