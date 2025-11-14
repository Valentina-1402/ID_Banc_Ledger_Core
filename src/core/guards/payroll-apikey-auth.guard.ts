import {
  CanActivate,
  ExecutionContext,
  Inject,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
// import { JwtService } from '@nestjs/jwt';
import { Request } from 'express';
import * as dotenv from 'dotenv';
import { Reflector } from '@nestjs/core';
import { APP_REPOSITORIES } from '../constants';
import { AppInputException } from '../exceptions';
import { PayrollProfileRepository } from '../database/repositories/payroll/payroll-profile.repo';

dotenv.config({});

@Injectable()
export class PayrollApiKeyAuthGuard implements CanActivate {
  constructor(
    @Inject(APP_REPOSITORIES.PAYROLL_PROFILE)
    private readonly payrollProfileRepo: PayrollProfileRepository,
    private reflector: Reflector,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const token = this.extractTokenFromHeader(request);
    if (!token) {
      throw new UnauthorizedException();
    }
    try {
      const orgId = request.params['organizationId'];
      if (!orgId) {
        throw new AppInputException('Organization Info missing');
      }
      const profile = await this.payrollProfileRepo.findOne({
        where: {
          apiKey: token,
          organizationId: orgId,
        },
      });
      if (!profile) {
        throw new AppInputException('Invalid apik key');
      }
      // 💡 We're assigning the payload to the request object here
      // so that we can access it in our route handlers
      // request['application'] = payload;
    } catch (e) {
      console.log(e);
      throw new UnauthorizedException();
    }
    return true;
  }

  private extractTokenFromHeader(request: Request): string | undefined {
    const [type, token] = request.headers.authorization?.split(' ') ?? [];
    return type === 'Bearer' ? token : undefined;
  }
}
