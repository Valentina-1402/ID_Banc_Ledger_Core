import { Injectable } from '@nestjs/common';
import BlacklistedTokenModel from '../database/models/blacklisted-tokens.model';
import { Request, Response, NextFunction } from 'express';

@Injectable()
export class BlacklistedTokenMiddleware {
  async use(req: Request, res: Response, next: NextFunction) {
    if (req.headers.authorization) {
      const token = req.headers.authorization.split(' ')[1];
      if (token) {
        // console.time('Check_Blacklist');
        const result = await BlacklistedTokenModel.findOne({
          where: {
            token,
          },
        });
        // console.timeEnd('Check_Blacklist');
        if (result) {
          return res.status(401).json({
            message: 'Unauthorized, invalid token',
          });
        }
      }
    }
    next();
  }
}
