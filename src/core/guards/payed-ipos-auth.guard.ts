import {
    CanActivate,
    ExecutionContext,
    Injectable,
    UnauthorizedException,
  } from '@nestjs/common';
  import { Request } from 'express';
  import * as dotenv from 'dotenv';
  import { Reflector } from '@nestjs/core';
  import { AppInputException } from '../exceptions';
  
  dotenv.config({});
  
  @Injectable()
  export class PayedIposApiKeyAuthGuard implements CanActivate {
    constructor(private reflector: Reflector) {}
  
    async canActivate(context: ExecutionContext): Promise<boolean> {
      const request = context.switchToHttp().getRequest();
      const token = this.extractTokenFromHeader(request);
      if (!token) {
        throw new UnauthorizedException();
      }
      try {
        const defaultKey = process.env.PAYED_POS_CLIENT_SECRET ?? '';
  
        if (!defaultKey) {
          throw new AppInputException('Unable to locate API key');
        }
  
        if (token !== defaultKey) {
          throw new AppInputException('Invalid API key');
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
  