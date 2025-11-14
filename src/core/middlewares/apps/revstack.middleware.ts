/* eslint-disable @typescript-eslint/no-explicit-any */
import {
  Inject,
  Injectable,
  NestMiddleware,
  UnauthorizedException,
} from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { AuthRepresentation } from '../../types/models/auth.representation';
import { APP_REPOSITORIES } from 'src/core/constants';
import { RevstackAppOrganizationRepository } from 'src/core/database/repositories/revstack/revstack-app-organization.repo';
import { RevstackAppUserRepository } from 'src/core/database/repositories/revstack/revstack-app-user.repo';
import { PosTerminalRepository } from 'src/core/database/repositories/pos-terminal.repo';
import { AppRepository } from 'src/core/database/repositories/app.repo';
import { APP_LABELS } from 'src/core/types/apps';
import { APP_STATUS } from 'src/core/types/enums';
import { MiddlewareCommon } from '../common';

@Injectable()
export class RevstackAppAuthMiddleware implements NestMiddleware {
  constructor(
    @Inject(APP_REPOSITORIES.REVSTACK_APP_ORGANIZATION)
    private readonly revstackOrgRepo: RevstackAppOrganizationRepository,
    @Inject(APP_REPOSITORIES.REVSTACK_APP_USER)
    private readonly revstackUserRepo: RevstackAppUserRepository,
    @Inject(APP_REPOSITORIES.POS_TERMINAL)
    private readonly posTerminalRepo: PosTerminalRepository,
    @Inject(APP_REPOSITORIES.APP)
    private readonly appsRepo: AppRepository,
  ) {}
  async use(req: Request, res: Response, next: NextFunction): Promise<void> {
    await this.verifyAppAvailability();
    const url = req.path;
    const bearerToken = req.headers.authorization?.split(' ')[1];
    const posKey = req.headers['x-pos-key'];
    const apiKey: any = req.headers['x-api-key'];

    if (url.includes('open')) {
      next();
      return;
    }

    if (url.includes('/public/')) {
      if (apiKey) {
        const revstackOrg = await this.isRevstackOrganization(apiKey);
        req.headers['x-revstack-org-id'] = revstackOrg.organizationId;
        next();
        return;
      }
      throw new UnauthorizedException('not authorized');
    }

    if (!url.includes('register')) {
      if (!bearerToken && !posKey)
        throw new UnauthorizedException('not authorized');
    }

    try {
      const commonMidleWare = new MiddlewareCommon();

      if (bearerToken) {
        const user = await commonMidleWare.jwtAuth(bearerToken);
        const authUser = <AuthRepresentation>user;

        if (user) {
          if (!(await this.isAppMember(authUser))) {
            throw new UnauthorizedException(
              `User is not a member of the Revstack app!`,
            );
          }
        }

        req.user = user;
      } else if (posKey) {
        const posData = await commonMidleWare.verifyPosToken({
          token: <string>posKey,
          posTerminalRepo: this.posTerminalRepo,
        });

        console.log(posData);
      }

      next();
    } catch (error) {
      console.log(error);
      throw new UnauthorizedException(error.message);
    }
  }

  private async isAppMember(userData: AuthRepresentation): Promise<boolean> {
    const appMember = await this.revstackUserRepo.findOne({
      where: {
        id: userData.userId,
      },
    });

    if (appMember) {
      return true;
    }

    return false;
  }

  private async verifyAppAvailability(): Promise<void> {
    const app = await this.appsRepo.findOne({
      where: {
        label: APP_LABELS.REVSTACK_APP,
      },
    });

    if (!app) {
      throw new UnauthorizedException('Invalid App!!!');
    }

    if (app.status !== APP_STATUS.ACTIVE) {
      throw new UnauthorizedException('App Not available!!!');
    }
  }

  private async isRevstackOrganization(apiKey: string) {
    const revstackOrg = await this.revstackOrgRepo.findOne({
      where: {
        apiKey,
      },
    });
    if (!revstackOrg)
      throw new UnauthorizedException('Invalid API key. Access denied.');

    return revstackOrg;
  }
}
