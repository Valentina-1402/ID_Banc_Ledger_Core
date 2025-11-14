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
import { VirtualAccountProfileRepository } from '../database/repositories/virtual-account-profile.repo';
import { AppInputException } from '../exceptions';

dotenv.config({});

@Injectable()
export class VirtualAccountProfileApiKeyAuthGuard implements CanActivate {
  constructor(
    @Inject(APP_REPOSITORIES.VIRTUAL_ACCOUNT_PROFILE)
    private readonly virtualAccountProfileRepo: VirtualAccountProfileRepository,
    private reflector: Reflector,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const token = this.extractTokenFromHeader(request);
    if (!token) {
      throw new UnauthorizedException();
    }
    try {
      //   const payload = await this.jwtService.verifyAsync(token, {
      //     secret: process.env.JWT_SECRET,
      //   });
      const profile = await this.virtualAccountProfileRepo.findOne({
        where: {
          secretKey: token,
        },
      });

      if (!profile) {
        throw new AppInputException('Invalid secret key');
      }
      // 💡 We're assigning the payload to the request object here
      // so that we can access it in our route handlers
      //   request['application'] = payload;
    } catch {
      throw new UnauthorizedException();
    }
    return true;
  }

  private extractTokenFromHeader(request: Request): string | undefined {
    const [type, token] = request.headers.authorization?.split(' ') ?? [];
    return type === 'Bearer' ? token : undefined;
  }
}
