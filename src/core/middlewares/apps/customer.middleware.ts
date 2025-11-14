import {
  Inject,
  Injectable,
  NestMiddleware,
  UnauthorizedException,
} from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { APP_REPOSITORIES } from 'src/core/constants';
import { AppRepository } from 'src/core/database/repositories/app.repo';
import { APP_LABELS } from 'src/core/types/apps';
import { APP_STATUS, USER_TYPE } from 'src/core/types/enums';
import { AuthRepresentation } from 'src/core/types/models/auth.representation';
import { CustomerAppCustomerRepository } from 'src/core/database/repositories/customer/customer-app-customer.repo';
import { MiddlewareCommon } from '../common';
import { PosTerminalRepository } from 'src/core/database/repositories/pos-terminal.repo';
import { AppInputException } from 'src/core/exceptions';
import { RevstackCustomerRepository } from 'src/core/database/repositories/revstack/customer/customer.repo';

@Injectable()
export class CustomerAppAuthMiddleware implements NestMiddleware {
  constructor(
    @Inject(APP_REPOSITORIES.APP)
    private readonly appsRepo: AppRepository,
    @Inject(APP_REPOSITORIES.CUSTOMER_APP_CUSTOMERS)
    private readonly customersRepo: CustomerAppCustomerRepository,
    @Inject(APP_REPOSITORIES.REVSTACK_APP_CUSTOMER)
    private readonly revstackCustomersRepo: RevstackCustomerRepository,
    @Inject(APP_REPOSITORIES.POS_TERMINAL)
    private readonly posTerminalRepo: PosTerminalRepository,
  ) {}
  async use(req: Request, res: Response, next: NextFunction): Promise<void> {
    await this.verifyAppAvailability();
    const url = req.path;
    const bearerToken = req.headers.authorization?.split(' ')[1];
    const posKey = req.headers['x-pos-key'];

    try {
      if (!bearerToken && !posKey)
        throw new UnauthorizedException('not authorized');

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
              `User is not a member of the customer app!`,
            );
          }
        }

        req.user = user;
      } else if (posKey) {
        const posData = await commonMidleWare.verifyPosToken({
          token: <string>posKey,
          posTerminalRepo: this.posTerminalRepo,
        });

        if (!url.includes('pos/')) {
          throw new AppInputException('Endpoint not accessible from Terminal');
        }
        console.log(posData);
      }

      next();
    } catch (error) {
      console.log(error);
      throw new UnauthorizedException(error.message);
    }
  }

  private async isAppMember(userData: AuthRepresentation): Promise<boolean> {
    const revstackCustomer = await this.revstackCustomersRepo.findOne({
      where: {
        userId: userData.userId,
      },
    });

    if (!revstackCustomer) return false;

    const appMember = await this.customersRepo.findOne({
      where: {
        customerId: revstackCustomer.id,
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

  private async verifyAppAvailability(): Promise<void> {
    const app = await this.appsRepo.findOne({
      where: {
        label: APP_LABELS.CUSTOMER_APP,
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
