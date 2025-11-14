import {
  Inject,
  Injectable,
  NestMiddleware,
  UnauthorizedException,
} from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { APP_REPOSITORIES } from 'src/core/constants';
import { AppInputException } from 'src/core/exceptions';
import { AppRepository } from 'src/core/database/repositories/app.repo';
import { APP_LABELS } from 'src/core/types/apps';
import { APP_STATUS, USER_TYPE } from 'src/core/types/enums';
import { EmployeeAppRepository } from 'src/core/database/repositories/employee/employee-app.repo';
import { IbsUserRepository } from 'src/core/database/repositories/employee/ibs-user.repo';
import { EmployeeAppEmployeeRepository } from 'src/core/database/repositories/employee/employee-app-employee.repo';
import { AuthRepresentation } from 'src/core/types/models/auth.representation';
import { MiddlewareCommon } from '../common';

@Injectable()
export class EmployeeAppAuthMiddleware implements NestMiddleware {
  constructor(
    @Inject(APP_REPOSITORIES.APP)
    private readonly appsRepo: AppRepository,
    @Inject(APP_REPOSITORIES.EMPLOYEE_APP)
    private readonly employeeAppRepo: EmployeeAppRepository,
    @Inject(APP_REPOSITORIES.EMPLOYEE_APP_EMPLOYEES)
    private readonly employeeRepo: EmployeeAppEmployeeRepository,
    @Inject(APP_REPOSITORIES.IBS_USER)
    private readonly ibsUserRepo: IbsUserRepository,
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
            !(await this.isAppMember(authUser) || await this.isIbsMember(authUser)) &&
            !this.isAdminUser(authUser) &&
            !url.includes('register')
          ) {
            throw new UnauthorizedException(
              `User is not a member of the employee app!`,
            );
          }
        }

        req.user = user;
      } else if (apiKey) {
        await this.verifyApiKey(<string>apiKey);
      } else if (!url.includes('register')) {
        throw new UnauthorizedException('not authorized');
      }

      next();
    } catch (error) {
      console.log(error);
      throw new UnauthorizedException(error.message);
    }
  }

  private async isIbsMember(userData: AuthRepresentation): Promise<boolean> {
    const ibsUser = await this.ibsUserRepo.findOne({
      where: {
        userId: userData.userId,
      },
    });

    if (ibsUser) {
      return true;
    }

    return false;
  }


  private async isAppMember(userData: AuthRepresentation): Promise<boolean> {
    const appMember = await this.employeeRepo.findOne({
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
      const app = await this.employeeAppRepo.findOne({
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
        label: APP_LABELS.EMPLOYEE_APP,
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
