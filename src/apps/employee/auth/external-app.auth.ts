import {
  ExecutionContext,
  UnauthorizedException,
  createParamDecorator,
} from '@nestjs/common';

export const ExternalPayrollAppAuth = createParamDecorator(
  async (data: unknown, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest();

    const apiKey = request.headers['x-api-key'] || false;

    if (!apiKey) {
      throw new UnauthorizedException(
        `Missing Request header for this resource: x-api-key`,
      );
    }
    return apiKey;
  },
);
