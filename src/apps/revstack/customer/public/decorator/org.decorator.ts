import {
  BadRequestException,
  createParamDecorator,
  ExecutionContext,
} from '@nestjs/common';

export const RevstackOrgId = createParamDecorator(
  (data: unknown, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest();
    const organizationId = request.headers['x-revstack-org-id'];
    if (!organizationId)
      throw new BadRequestException('Missing x-api-key in the request header.');
    return organizationId;
  },
);
