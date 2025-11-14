import {
  Inject,
  Injectable,
  NestMiddleware,
  UnauthorizedException,
} from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { AppInputException } from 'src/core/exceptions';
import { APP_LABELS } from 'src/core/types/apps';
import { USER_TYPE, APP_STATUS } from 'src/core/types/enums';
import { AuthRepresentation } from 'src/core/types/models/auth.representation';
import { MiddlewareCommon } from '../common';
import { APP_REPOSITORIES } from 'src/core/constants';
import { SchoolablePaySchoolRepository } from 'src/core/database/repositories/schoolable-pay/schoolable-pay-schools.repo';
import { AppRepository } from 'src/core/database/repositories/app.repo';

@Injectable()
export class SchoolablePayMiddleware implements NestMiddleware {
  constructor(
    @Inject(APP_REPOSITORIES.SCHOOLABLEPAY_SCHOOLS)
    private readonly schoolRepo: SchoolablePaySchoolRepository,
    @Inject(APP_REPOSITORIES.APP)
    private readonly appsRepo: AppRepository,
  ) {}
  async use(req: Request, res: Response, next: NextFunction): Promise<void> {
    await this.verifyAppAvailability();
    const url = req.path;
    const bearerToken = req.headers.authorization?.split(' ')[1];
    const apiKey = req.headers['x-api-key'] ?? false;

    try {
      const commonMidleWare = new MiddlewareCommon();

      if (bearerToken) {
        const user = await commonMidleWare.jwtAuth(bearerToken);
        const authUser = <AuthRepresentation>user;

        if (user) {
          if (
            !(await this.isAppMember(authUser)) &&
            !this.isAdminUser(authUser) &&
            !url.includes('register')
          ) {
            throw new UnauthorizedException(
              `User is not a member of the schoolable pay app!`,
            );
          }
        }

        req.user = user;
      }
      if (apiKey) {
        const { app }: any = await this.verifyApiKey(<string>apiKey);
        req.headers['x-scp-school-id'] = app.id;
      } else if (!url.includes('register')) {
        throw new UnauthorizedException('not authorized');
      }

      next();
    } catch (error) {
      console.log(error);
      throw new UnauthorizedException(error.message);
    }
  }

  private async isAppMember(userData: AuthRepresentation): Promise<boolean> {
    const appOwner = await this.schoolRepo.findOne({
      where: {
        ownerId: userData.userId,
      },
    });

    if (appOwner) {
      return true;
    }

    // check student, staff

    return false;
  }

  private isAdminUser(userData: AuthRepresentation): boolean {
    if (
      userData.type !== USER_TYPE.SUPER_ADMIN &&
      userData.type !== USER_TYPE.ADMIN
    ) {
      return false;
    }

    return true;
  }

  private async verifyApiKey(apiKey: string) {
    return new Promise(async (resolve, reject) => {
      const app = await this.schoolRepo.findOne({
        where: {
          apiKey,
          isDeleted: false,
        },
      });

      if (!app) {
        return reject(new AppInputException('Invalid Api key'));
      }

      resolve({
        app,
      });
    });
  }

  private async verifyAppAvailability(): Promise<void> {
    const app = await this.appsRepo.findOne({
      where: {
        label: APP_LABELS.SCHOOLABLEPAY_APP,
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
