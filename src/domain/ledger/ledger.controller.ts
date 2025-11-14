import {
  Controller,
  Post,
  Get,
  Param,
  Body,
  UseFilters,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBody, ApiProperty, ApiQuery, ApiTags } from '@nestjs/swagger';
// import { ApiBasicAuth, ApiBearerAuth } from '@nestjs/swagger';
import {
  AppInputException,
  BaseAppExceptionsFilter,
} from '../../core/exceptions';
import { JournalType } from '../../core/types/enums';
import { UserService } from '../../domain/user/user.service';
import { AccountService } from './account/account.service';
import { CoaService } from './coa/coa.service';
import { TransactionService } from './transaction/transaction.service';
import { successResponse } from 'src/core/http/responses/common.response';
import { JwtApiKeyAuthGuard } from '../auth/guards/jwt-api-guard';

class CreateAccountPayload {
  @ApiProperty({
    type: 'string',
  })
  ownerId!: string;
}

class FundAccounttPayload {
  @ApiProperty({
    type: 'string',
  })
  ownerId!: string;

  @ApiProperty({
    type: Number,
  })
  amount!: number;
}

class WithdrawAccountPayload {
  @ApiProperty({
    type: 'string',
  })
  ownerId!: string;

  @ApiProperty({
    type: Number,
  })
  amount!: number;
}

class TransferAccountPayload {
  @ApiProperty({
    type: 'string',
  })
  senderId!: string;

  @ApiProperty({
    type: 'string',
  })
  receiverId!: string;

  @ApiProperty({
    type: Number,
  })
  amount!: number;
}

@Controller('ledger')
// @ApiBearerAuth()
// @ApiBasicAuth()
@ApiTags('ledger')
@UseFilters(BaseAppExceptionsFilter)
export class LedgerController {
  constructor(
    private readonly accountService: AccountService,
    private readonly chartOfAccountService: CoaService,
    private readonly userService: UserService,
    private readonly transactionService: TransactionService,
  ) {}

  // @Post('/account/internal/create')
  // @ApiBody({
  //   type: CreateAccountPayload,
  //   description: 'set organization input',
  // })
  // async createInternalAccount(@Body() body: { ownerId: string }) {
  //   const user = await this.userService.findById(body.ownerId);

  //   if (!user) {
  //     throw new AppInputException('Invalid User');
  //   }

  //   return this.accountService.createInternalAccounts({
  //     ownerId: body.ownerId,
  //   });
  // }

  // @Get('/account/:accountNumber')
  // async getAccount(@Param('accountNumber') accountNumber: string) {
  //   return this.accountService.getAccount({
  //     accountNumber,
  //   });
  // }

  // @Get('/coa')
  // async getAllAccounts() {
  //   return this.chartOfAccountService.listAccounts();
  // }

  // @Get('/wallet/accounts/:mainAccountNumber')
  // async listWalletAccounts(@Param('mainAccountNumber') accountNumber: string) {
  //   const accountPairs = await this.accountService.getWalletAccounts({
  //     mainAccountNumber: accountNumber,
  //   });

  //   return accountPairs;
  // }

  // @Get('/transaction-blocks/:accountNumber')
  // async listAccountBlocks(@Param('accountNumber') accountNumber: string) {
  //   const txBlocks = await this.accountService.listTransactionBlocks({
  //     accountNumber,
  //   });

  //   return txBlocks;
  // }

  // @Get('/transactions-by-blockId/:blockId')
  // async listTransactionsByBlockId(@Param('blockId') blockId: string) {
  //   const txLists = await this.transactionService.getJournalEntries(blockId);

  //   return txLists;
  // }

  // @Get('transactions/account/:accountNumber')
  // // @UseGuards(JwtApiKeyAuthGuard)
  // @ApiQuery({ name: 'page', required: false, type: Number })
  // @ApiQuery({ name: 'limit', required: false, type: Number })
  // @ApiQuery({ name: 'sortField', required: false, type: String })
  // @ApiQuery({ name: 'sortOrder', required: false, type: String })
  // @ApiQuery({ name: 'filter', required: false, type: String })
  // async listWalletTransactions(
  //   @Param('accountNumber') accountNumber: string,
  //   @Query('page') page = 1,
  //   @Query('limit') limit = 50,
  //   @Query('sortField') sortField: string,
  //   @Query('sortOrder') sortOrder: 'ASC' | 'DESC',
  // ) {
  //   const walletTransactions =
  //     await this.transactionService.listWalletTransactions(
  //       {
  //         filter: {
  //           page,
  //           limit,
  //           sortField,
  //           sortOrder,
  //         },
  //       },
  //       {
  //         accountNumber,
  //       },
  //     );

  //   return successResponse({
  //     walletTransactions,
  //   });
  // }
}
