import {
  BadRequestException,
  createParamDecorator,
  ExecutionContext,
} from '@nestjs/common';

export const DeviceCheck = createParamDecorator(
  (data: unknown, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest();
    const deviceId = request.headers['x-ibs-user-device-id'];
    if (!deviceId)
      throw new BadRequestException('Missing x-ibs-user-device-id in the request header.');
    return deviceId;
  },
);


