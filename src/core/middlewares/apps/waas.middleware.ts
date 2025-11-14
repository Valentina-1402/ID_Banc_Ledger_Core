import {
  Inject,
  Injectable,
  NestMiddleware,
  UnauthorizedException,
} from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { AuthRepresentation } from 'src/core/types/models/auth.representation';
import { Logger } from '@nestjs/common';
import { MiddlewareCommon } from '../common';
import { APP_REPOSITORIES } from 'src/core/constants';
import { AppRepository } from 'src/core/database/repositories/app.repo';
import { APP_LABELS } from 'src/core/types/apps';
import { APP_STATUS } from 'src/core/types/enums';

@Injectable()
export class WaaSAppAuthMiddleware implements NestMiddleware {
  private readonly logger = new Logger(WaaSAppAuthMiddleware.name);

  constructor(
    @Inject(APP_REPOSITORIES.APP)
    private readonly appsRepo: AppRepository,
  ) {}

  async use(req: Request, res: Response, next: NextFunction): Promise<void> {
    await this.verifyAppAvailability();

    try {
      const url = req.path;

      if (url.includes('open')) {
        next();
        return;
      }

      let authUser: AuthRepresentation;
      const apiKey = req.headers['x-api-key'];
      const commonMidleWare = new MiddlewareCommon();

      if (apiKey) {
        try {
          authUser = await commonMidleWare.apiKeyAuth(apiKey as string);
        } catch (e) {
          throw e;
          // throw new UnauthorizedException(`Invalid Auth token!`);
        }
      } else {
        throw new UnauthorizedException(`No Authentication found!`);
      }

      req.user = authUser;
      next();
    } catch (error) {
      throw new UnauthorizedException(error.message);
    }
  }

  private async verifyAppAvailability(): Promise<void> {
    const app = await this.appsRepo.findOne({
      where: {
        label: APP_LABELS.WAAS_APP,
      },
    });

    if (!app) {
      throw new UnauthorizedException('Invalid App!!!');
    }

    if (app.status !== APP_STATUS.ACTIVE) {
      throw new UnauthorizedException('App Not available!!!');
    }
  }
}
