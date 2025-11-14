import { ApiResponseProperty } from '@nestjs/swagger';

export enum BASE_RESPONSE_STATUS {
  SUCCESS = 'success',
  ERROR = 'error',
}
export class BaseResponse {
  @ApiResponseProperty({ enum: ['error', 'success'] })
  status: 'error' | 'success';

  @ApiResponseProperty()
  message: string;
}
