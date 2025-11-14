import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseFilters,
} from '@nestjs/common';
import {
  ApiBasicAuth,
  ApiBearerAuth,
  ApiBody,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { BaseAppExceptionsFilter } from 'src/core/exceptions';
import { PosTerminalService } from 'src/domain/pos-terminal/pos-terminal.service';
import {
  AssignPosTerminalDTO,
  AssignPosTerminalResponse,
  BulkAssignPosTerminalDTO,
  BulkUnassignPosTerminalDTO,
  CreatePosProfileAdminDTO,
  CreatePosProfileResponse,
  CreatePosTerminalDTO,
  CreatePosTerminalResponse,
  RetryPosSettlementDTO,
  RetryPosSettlementResponse,
  UnassignPosTerminalDTO,
} from './pos.dto';
import {
  HttpResourceQuery,
  PaginationQueryDto,
} from 'src/core/utils/paginator/query-dto';
import { SettlementService } from 'src/domain/pos-terminal/settlement/settlement.service';
import { PosTransactionService } from 'src/domain/pos-terminal/pos-transaction/pos-transaction.service';
import {
  ApproveSettlementGroupDto,
  ApproveVendorSettlementGroupDto,
  SetUserPinDto,
  SettlementGroupVendorsDto,
  UpdatePosPinDto,
} from 'src/domain/pos-terminal/dto';
import { successResponse } from 'src/core/http/responses/common.response';
import { IposService } from 'src/domain/pos-terminal/ipos/ipos.service';
import {
  CreateIposChargeProfileDto,
  CreateIposChargeProfileResponseDto,
  CreateIposTerminalDto,
  CreateIposTerminalResponseDto,
  UpdateIposChargeProfileDto,
  UpdateIposTerminalDto,
} from 'src/domain/pos-terminal/ipos/ipos.types';
import { WalletTransactionService } from 'src/domain/wallet/wallet-transaction/wallet-transaction.service';

@Controller('admin/pos-terminal')
@ApiTags('admin/pos-terminal')
@ApiBearerAuth()
@ApiBasicAuth()
@UseFilters(BaseAppExceptionsFilter)
export class PosTerminalController {
  constructor(
    private readonly postTerminalService: PosTerminalService,
    private readonly posSettlementService: SettlementService,
    private readonly posTransactionService: PosTransactionService,
    private readonly IposTerminalService: IposService,
    private readonly walletTxService: WalletTransactionService,
  ) {}

  @ApiResponse({
    type: CreatePosProfileResponse,
  })
  @ApiBody({
    type: CreatePosProfileAdminDTO,
  })
  @Post('/profile')
  async createPosProfile(
    @Body() body: CreatePosProfileAdminDTO,
  ): Promise<CreatePosProfileResponse> {
    const profileId = await this.postTerminalService.createPosProfile(body);

    return {
      profileId,
      message: 'POS terminal Profile created',
    };
  }

  @Get('/profile/:ownerId')
  async listPosProfilea(
    @Param('ownerId') ownerId: string,
    @Query() query: PaginationQueryDto,
  ) {
    const queryInput = HttpResourceQuery.extractQuery(query);
    const mergedInput = HttpResourceQuery.mergeQueryFilter(queryInput, {
      ownerId,
    });
    const resp = await this.postTerminalService.listAllPosProfiles({
      queryInput: mergedInput,
    });

    return resp;
  }

  @ApiResponse({
    type: AssignPosTerminalResponse,
  })
  @ApiBody({
    type: AssignPosTerminalDTO,
  })
  @Post('/assign')
  async assignPosTerminal(
    @Body() body: AssignPosTerminalDTO,
  ): Promise<AssignPosTerminalResponse> {
    await this.postTerminalService.assignPosTerminal(body);

    return {
      message: 'Terminal Assigned',
    };
  }

  @ApiResponse({
    type: CreatePosTerminalResponse,
  })
  @ApiBody({
    type: CreatePosTerminalDTO,
  })
  @Post('/create')
  async createPosTerminal(
    @Body() body: CreatePosTerminalDTO,
  ): Promise<CreatePosTerminalResponse> {
    const terminal = await this.postTerminalService.createPosTerminal(body);

    return {
      terminal: terminal.dataValues,
    };
  }

  @ApiResponse({
    type: AssignPosTerminalResponse,
  })
  @ApiBody({
    type: UnassignPosTerminalDTO,
  })
  @Post('/unassign')
  async unAssignPosTerminal(
    @Body() body: UnassignPosTerminalDTO,
  ): Promise<AssignPosTerminalResponse> {
    await this.postTerminalService.unassignPosTerminal(body);

    return {
      message: 'Terminal Unassigned',
    };
  }

  @ApiBody({
    type: UpdatePosPinDto,
  })
  @Post('/settings/pin-update')
  async updatePosPin(@Body() body: UpdatePosPinDto) {
    await this.postTerminalService.updatePosPin(body);

    return successResponse({
      message: 'POS pin has been updated!!!',
    });
  }

  @ApiBody({
    type: SetUserPinDto,
  })
  @Post('/user/set-pin')
  async setUserPin(@Body() body: SetUserPinDto) {
    await this.postTerminalService.setUserPin(body);
    console.log(body);

    return successResponse({
      message: 'User Pin Update!!!',
    });
  }

  @ApiResponse({
    type: AssignPosTerminalResponse,
  })
  @ApiBody({
    type: BulkAssignPosTerminalDTO,
  })
  @Post('/bulk/assign')
  async assignPosTerminals(
    @Body() body: BulkAssignPosTerminalDTO,
  ): Promise<AssignPosTerminalResponse> {
    await this.postTerminalService.assignPosTerminals(body);

    return {
      message: 'Terminals Assigned',
    };
  }

  @ApiResponse({
    type: AssignPosTerminalResponse,
  })
  @ApiBody({
    type: BulkUnassignPosTerminalDTO,
  })
  @Post('/bulk/unassign')
  async unassignPosTerminals(
    @Body() body: BulkUnassignPosTerminalDTO,
  ): Promise<AssignPosTerminalResponse> {
    await this.postTerminalService.unassignPosTerminals(body);

    return {
      message: 'Terminals Un-assigned',
    };
  }

  @Get('/transactions')
  async listTransactions(@Query() query: PaginationQueryDto) {
    const queryInput = HttpResourceQuery.extractQuery(query);
    const resp = await this.posTransactionService.listPosTransactions({
      queryInput,
    });

    return resp;
  }

  @Get('/transactions/client/failed-transactions')
  async listClientFailedTransactions(@Query() query: PaginationQueryDto) {
    const queryInput = HttpResourceQuery.extractQuery(query);
    const resp =
      await this.posTransactionService.listClientFailedPosTransactionRecords({
        queryInput,
      });

    return resp;
  }
  @Get('/processor-callbacks')
  async listTransactionCallbacks(@Query() query: PaginationQueryDto) {
    const queryInput = HttpResourceQuery.extractQuery(query);
    const resp = await this.posTransactionService.listTransactionCallbacks({
      pagination: {
        ...queryInput,
      },
    });

    return resp;
  }

  @Get('/settlements')
  async listSettlements(@Query() query: PaginationQueryDto) {
    const queryInput = HttpResourceQuery.extractQuery(query);
    const mergedInput = HttpResourceQuery.mergeQueryFilter(queryInput, {
      label: 'little_app',
    });
    const resp = await this.posSettlementService.listSettlements({
      queryInput: mergedInput,
    });

    return resp;
  }

  @ApiResponse({
    type: RetryPosSettlementResponse,
  })
  @ApiBody({
    type: RetryPosSettlementDTO,
  })
  @Post('/settlement/retry')
  async retryPosSettlement(
    @Body() body: RetryPosSettlementDTO,
  ): Promise<RetryPosSettlementResponse> {
    await this.posSettlementService.retryPosSettlement(body);

    return {
      message: 'Settlement retried!!!',
    };
  }

  // @Get('/terminals')
  // async listPosTerminals(@Query() query: PaginationQueryDto) {
  //   const queryInput = HttpResourceQuery.extractQuery(query);
  //   const resp = await this.postTerminalService.listPosTerminals({
  //     pagination: {
  //       ...queryInput,
  //     },
  //   });

  //   return resp;
  // }

  @Get('/terminals')
  async listWallets(@Query() query: PaginationQueryDto) {
    const queryInput = HttpResourceQuery.extractQuery(query);

    const resp = await this.postTerminalService.listPosTerminals({
      queryInput,
    });

    return resp;
  }

  @Get('/settlement-groups')
  async listSettlementGroups(@Query() query: PaginationQueryDto) {
    const queryInput = HttpResourceQuery.extractQuery(query);
    // const mergedInput = HttpResourceQuery.mergeQueryFilter(queryInput, {
    //   posProfileId,
    // });
    const resp = await this.posSettlementService.listSettlementGroups({
      queryInput,
    });

    return resp;
  }

  @ApiResponse({
    type: SettlementGroupVendorsDto,
  })
  @Get('/settlement-group/list-vendors/:settlementGroupId')
  async listSettlementGroupVendors(
    @Param('settlementGroupId') settlementGroupId: string,
  ) {
    const resp = await this.posSettlementService.listVendorsBySettlementGroup({
      settlementGroupId,
    });

    return resp;
  }

  @ApiBody({
    type: ApproveSettlementGroupDto,
  })
  @Post('/settlement-group/start-new')
  async approveSettlement(@Body() body: ApproveSettlementGroupDto) {
    await this.posSettlementService.approveSettlement(body);
    console.log(body);

    return successResponse({
      message: 'Settlement Approved!!!',
    });
  }

  @ApiBody({
    type: ApproveVendorSettlementGroupDto,
  })
  @Post('/settlement-group/vendor-approve')
  async approveVendorSettlement(@Body() body: ApproveVendorSettlementGroupDto) {
    await this.posSettlementService.approveAndSettlementTransactionsForVendor(
      body,
    );

    return successResponse({
      message: 'Vendor Settlement Approved!!!',
    });
  }

  @Get('/settlement/vendor-approvals')
  async listVendorSettlementApprovalRecords(
    @Query() query: PaginationQueryDto,
  ) {
    const queryInput = HttpResourceQuery.extractQuery(query);
    const resp = await this.posSettlementService.listVendorApprovalRecords({
      queryInput,
    });

    return resp;
  }

  @Get('/ipos/terminals')
  async listIposTerminals(@Query() query: PaginationQueryDto) {
    const queryInput = HttpResourceQuery.extractQuery(query);

    const resp = await this.IposTerminalService.listIposTerminals({
      queryInput,
    });

    return resp;
  }

  @Get('/ipos/charge-profiles')
  async listIposPriceProfile(@Query() query: PaginationQueryDto) {
    const queryInput = HttpResourceQuery.extractQuery(query);

    const resp = await this.IposTerminalService.listIposPricingProfiles({
      queryInput,
    });

    return resp;
  }

  @ApiResponse({
    type: CreateIposTerminalResponseDto,
  })
  @ApiBody({
    type: CreateIposTerminalDto,
  })
  @Post('/ipos/terminal')
  async createIpoTerminal(
    @Body() body: CreateIposTerminalDto,
  ): Promise<CreateIposTerminalResponseDto> {
    const resp = await this.IposTerminalService.createPosTerminal(body);

    return {
      id: resp.id,
    };
  }

  @ApiResponse({
    type: CreateIposChargeProfileResponseDto,
  })
  @ApiBody({
    type: CreateIposChargeProfileDto,
  })
  @Post('/ipos/charge-profile')
  async createIposChargeProfile(
    @Body() body: CreateIposChargeProfileDto,
  ): Promise<CreateIposChargeProfileResponseDto> {
    const resp = await this.IposTerminalService.createIposChargeProfile(body);

    return {
      id: resp.id,
    };
  }
  @ApiBody({
    type: UpdateIposTerminalDto,
  })
  @Patch('/ipos/terminal/update')
  async updateIposTerminal(@Body() body: UpdateIposTerminalDto) {
    await this.IposTerminalService.updateIposTerminal(body);

    return {
      message: 'Terminal updated!',
    };
  }

  @ApiBody({
    type: UpdateIposChargeProfileDto,
  })
  @Patch('/ipos/charge-profile/update')
  async updateIposChargeProfile(@Body() body: UpdateIposChargeProfileDto) {
    await this.IposTerminalService.updateChargeProfile(body);

    return {
      message: 'Terminal updated!',
    };
  }

  @Get('/ipos/settlements')
  async listIposSettlements(@Query() query: PaginationQueryDto) {
    const resp = await this.IposTerminalService.listPosSettlements({
      query,
    });

    return resp;
  }
  @Get('/ipos/transactions-by-settlement/:settlementId')
  async getTransactionForSettlement(
    @Param('settlementId') settlementId: string,
    @Query() query: PaginationQueryDto,
  ) {
    const queryInput = HttpResourceQuery.extractQuery(query);
    const mergedInput = HttpResourceQuery.mergeQueryFilter(queryInput, {
      posSettlementTag: {
        $ilike: `%_${settlementId}`,
      },
    });
    const resp = await this.walletTxService.listWalletTransactions({
      queryInput: mergedInput,
    });

    return resp;
  }

  @Get('/transactions-by-settlement-group/:settlementGroupId')
  async getTransactionBySettlementGroup(
    @Param('settlementGroupId') settlementGroupId: string,
    @Query() query: PaginationQueryDto,
  ) {
    const queryInput = HttpResourceQuery.extractQuery(query);
    const mergedInput = HttpResourceQuery.mergeQueryFilter(queryInput, {
      clientRef: {
        $ilike: `%_${settlementGroupId}`,
      },
    });
    const resp = await this.walletTxService.listWalletTransactions({
      queryInput: mergedInput,
    });

    return resp;
  }

  @Get('/transactions-by-ipos-terminal/:terminalId')
  async getTransactionByTermi(
    @Param('terminalId') terminalId: string,
    @Query() query: PaginationQueryDto,
  ) {
    const queryInput = HttpResourceQuery.extractQuery(query);
    const mergedInput = HttpResourceQuery.mergeQueryFilter(queryInput, {
      clientRef: {
        $ilike: `%_pos_${terminalId}%`,
      },
    });
    const resp = await this.walletTxService.listWalletTransactions({
      queryInput: mergedInput,
    });

    return resp;
  }

  @Get('/ipos/transactions')
  async listIposTransactions(@Query() query: PaginationQueryDto) {
    const queryInput = HttpResourceQuery.extractQuery(query);
    const mergedInput = HttpResourceQuery.mergeQueryFilter(queryInput, {
      clientRef: {
        $ilike: `%_pos_%`,
      },
    });
    const resp = await this.walletTxService.listWalletTransactions({
      queryInput: mergedInput,
    });

    return resp;
  }
}
