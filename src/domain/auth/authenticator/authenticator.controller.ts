import { Body, Controller, Post, UseFilters } from '@nestjs/common';
import { AuthenticatorService } from './authenticator.service';
import { ApiBody, ApiOperation, ApiTags } from '@nestjs/swagger';
import { BaseAppExceptionsFilter } from 'src/core/exceptions';
import { Register2FADto, Verify2FADto } from '../auth.dto';
import { successResponse } from 'src/core/http/responses/common.response';

@Controller('auth/2fa')
@ApiTags('auth')
@UseFilters(new BaseAppExceptionsFilter())
export class AuthenticatorController {
  constructor(private authenticatorService: AuthenticatorService) {}

  @Post('/register')
  @ApiBody({
    type: Register2FADto,
  })
  @ApiOperation({
    summary: 'An endpoint to register 2fa for a user that exists on our system',
  })
  async register2fa(@Body() data: Register2FADto) {
    const response = await this.authenticatorService.register2FA(data);
    return successResponse(response);
  }

  @Post('/verify')
  @ApiBody({
    type: Verify2FADto,
  })
  @ApiOperation({
    summary: 'An endpoint to verify 2fa token',
  })
  async verify2fa(@Body() data: Verify2FADto) {
    const response = await this.authenticatorService.verify2FA(data);
    return successResponse(response);
  }
}
