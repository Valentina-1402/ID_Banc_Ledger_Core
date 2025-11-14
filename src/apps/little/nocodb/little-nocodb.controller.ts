import { Controller, Get } from '@nestjs/common';
import { LittleNocoDbService } from './little-nocodb.service';
import { successResponse } from 'src/core/http/responses/common.response';
import { ApiOperation } from '@nestjs/swagger';

@Controller('app/little')
export class LittleNocoDbController {
  constructor(private readonly nocodbService: LittleNocoDbService) {}

  // @Get('open/nocodb/export-inactive')
  // @ApiOperation({
  //   description: 'Exports inactive wallets for noco db.',
  // })
  // async exportInactiveStudentWallet() {
  //   const response = await this.nocodbService.exportInactiveWallets();
  //   return successResponse({}, { message: response });
  // }

  // @Get('open/nocodb/transacted/export-inactive')
  // @ApiOperation({
  //   description:
  //     'Exports wallets transacted in january but inactive since march.',
  // })
  // async exportTransactedInactiveStudentWallet() {
  //   const response =
  //     await this.nocodbService.exportTransactedInJanuaryAndNotSinceMarch();
  //   return successResponse({}, { message: response });
  // }
}
