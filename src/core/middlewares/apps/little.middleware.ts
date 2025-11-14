import {
  Inject,
  Injectable,
  NestMiddleware,
  UnauthorizedException,
} from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { AuthRepresentation } from '../../types/models/auth.representation';
import { APP_REPOSITORIES } from 'src/core/constants';
import { LittleAppOrganizationRepository } from 'src/core/database/repositories/little/little-app-organization.repo';
import { LittleAppUserRepository } from 'src/core/database/repositories/little/little-app-user.repo';
import { APP_STATUS, USER_TYPE } from 'src/core/types/enums';
import { PosTerminalRepository } from 'src/core/database/repositories/pos-terminal.repo';
import { AppRepository } from 'src/core/database/repositories/app.repo';
import { APP_LABELS } from 'src/core/types/apps';
import { MiddlewareCommon } from '../common';
import { AppInputException } from 'src/core/exceptions';

@Injectable()
export class LittleAppAuthMiddleware implements NestMiddleware {
  constructor(
    @Inject(APP_REPOSITORIES.ORGANIZATION_MEMBERS)
    private readonly littleOrgRepo: LittleAppOrganizationRepository,
    @Inject(APP_REPOSITORIES.LITTLE_APP_USER)
    private readonly littleUserRepo: LittleAppUserRepository,
    @Inject(APP_REPOSITORIES.POS_TERMINAL)
    private readonly posTerminalRepo: PosTerminalRepository,
    @Inject(APP_REPOSITORIES.APP)
    private readonly appsRepo: AppRepository,
  ) {}
  async use(req: Request, res: Response, next: NextFunction): Promise<void> {
    await this.verifyAppAvailability();

    const bearerToken = req.headers.authorization?.split(' ')[1];
    const posKey = req.headers['x-pos-key'];
    const privateAuth = <string>req.headers['x-pauth-key'];

    const commonMidleWare = new MiddlewareCommon();

    try {
      const url = req.path;
      console.log(url);

      if (url.includes('open')) {
        next();
        return;
      }

      if (!bearerToken && !posKey && !privateAuth)
        throw new UnauthorizedException('not authorized');

      if (privateAuth) {
        if (
          !(privateAuth.includes('school_') && privateAuth.endsWith('_able'))
        ) {
          if (privateAuth != this.privateAuthAppKey())
            throw new AppInputException('Invalid Private Auth');
        }
      } else if (posKey) {
        const posData = await commonMidleWare.verifyPosToken({
          token: <string>posKey,
          posTerminalRepo: this.posTerminalRepo,
        });

        console.log(posData);
      } else if (bearerToken) {
        const user = await commonMidleWare.jwtAuth(bearerToken);
        const authUser = <AuthRepresentation>user;

        if (user) {
          if (
            !(await this.isAppMember(authUser)) &&
            !this.isAdminUser(authUser) &&
            !url.includes('onboard')
          ) {
            throw new UnauthorizedException(
              `User is not a member of the little app!`,
            );
          }
        }

        req.user = user;
      }

      next();
    } catch (error) {
      console.log(error);
      throw new UnauthorizedException(error.message);
    }
  }

  private async isAppMember(userData: AuthRepresentation): Promise<boolean> {
    const appMember = await this.littleUserRepo.findOne({
      where: {
        userId: userData.userId,
      },
    });

    if (appMember) {
      return true;
    }

    return false;
  }

  private isAdminUser(userData: AuthRepresentation): boolean {
    console.log(userData);
    if (
      userData.type !== USER_TYPE.SUPER_ADMIN &&
      userData.type !== USER_TYPE.ADMIN
    ) {
      return false;
    }

    return true;
  }

  private async verifyAppAvailability(): Promise<void> {
    const app = await this.appsRepo.findOne({
      where: {
        label: APP_LABELS.LITTLE_APP,
      },
    });

    if (!app) {
      throw new UnauthorizedException('Invalid App!!!');
    }

    if (app.status !== APP_STATUS.ACTIVE) {
      throw new UnauthorizedException('App Not available!!!');
    }
  }

  private privateAuthAppKey(): string {
    return 'de85d2ca-96cf-417b-ba6c-bb2bd5c3aac4';
  }
}
