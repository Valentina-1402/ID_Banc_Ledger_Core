import {
  BadRequestException,
  createParamDecorator,
  ExecutionContext,
} from '@nestjs/common';

export const SchoolAuth = createParamDecorator(
  (data: unknown, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest();
    const schoolId = request.headers['x-scp-school-id'];
    if (!schoolId)
      throw new BadRequestException('Missing x-api-key in the request header.');
    return schoolId;
  },
);

export const SchoolGroupAuth = createParamDecorator(
  (data: unknown, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest();
    const schoolId = request.headers['x-scp-school-id'];
    if (schoolId) return schoolId;
  },
);
