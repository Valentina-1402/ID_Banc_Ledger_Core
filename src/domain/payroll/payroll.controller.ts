import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseFilters,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiResponse, ApiTags } from '@nestjs/swagger';
import { BaseAppExceptionsFilter } from 'src/core/exceptions';
import {
  ActivatePayrollParametersDto,
  ActivatePayrollParametersResponseDto,
  AddPayrollAddonDto,
  AddPayrollAddonResponseDto,
  AddPayrollBeneficiaryToProfileDto,
  AddPayrollBeneficiaryToProfileResonseDto,
  AddPayrollItemDto,
  AddPayrollItemResponseDto,
  CopyPayrollAddonsDto,
  CopyPayrollAddonsResponseDto,
  DeletePayrollBeneficiaryDto,
  DeletePayrollBeneficiaryResponseDto,
  DeletePayrollDto,
  GeneratePayrollDto,
  GeneratePayrollResonseDto,
  ListPayrollItemsResponseDto,
  PayrollSnapshotDto,
  PayrollWalletBalancesResponseDto,
  PayslipSnapshot,
  RetryPayslipPaymentDto,
  UpdatePayrollBeneficiaryDto,
  UpdatePayrollBeneficiaryResponseDto,
  UpdatePayrollItemDto,
  UpdatePayrollItemResponseDto,
  UpdatePayrollProfileDto,
  UpdatePayrollProfileResponseDto,
  UpdatePayrollStatusDto,
  UpdatePayrollStatusResonseDto,
} from './dto';
import { PayrollService } from './payroll.service';
import { HttpResourceQuery, PaginationQueryDto } from 'src/core/utils/paginator/query-dto';
import { BeneficiaryService } from './beneficiary/beneficiary.service';
import { ItemAddonService } from './item-addon/item-addon.service';
import { PayrollApiKeyAuthGuard } from 'src/core/guards/payroll-apikey-auth.guard';
import { WalletTransactionService } from '../wallet/wallet-transaction/wallet-transaction.service';

@ApiTags('core-payroll')
@UseFilters(BaseAppExceptionsFilter)
@ApiBearerAuth()
@UseGuards(PayrollApiKeyAuthGuard)
@Controller('core-payroll/:organizationId')
export class PayrollController {
  constructor(
    private readonly payrollService: PayrollService,
    private readonly beneficiaryService: BeneficiaryService,
    private readonly itemAddonService: ItemAddonService,
    private readonly walletTxService: WalletTransactionService
  ) {}
  @Patch('/profile')
  @ApiResponse({
    type: UpdatePayrollProfileDto,
  })
  @ApiBody({
    type: UpdatePayrollProfileResponseDto,
  })
  async updatePayrollProfile(@Body() body: UpdatePayrollProfileDto) {
    return this.payrollService.updatePayrollProfile(body);
  }

  @Get('/profile')
  async listPayrollProfile(
    @Param('organizationId') organizationId: string,
    @Query() query: PaginationQueryDto,
  ) {
    // const queryInput = HttpResourceQuery.extractQuery(query);
    // const mergedInput = HttpResourceQuery.mergeQueryFilter(queryInput, {
    //   clientRef: {
    //     $ilike: `%_${settlementGroupId}`,
    //   },
    // });
    const resp = await this.payrollService.listProfiles({
      query,
      organizationId,
    });

    return resp;
  }

  @Post('/profile/add-beneficiary')
  @ApiResponse({
    type: AddPayrollBeneficiaryToProfileResonseDto,
  })
  @ApiBody({
    type: AddPayrollBeneficiaryToProfileDto,
  })
  async addPayrollBeneficiaryToProfile(
    @Body() body: AddPayrollBeneficiaryToProfileDto,
    @Param('organizationId') organizationId: string,
  ) {
    const resp = await this.beneficiaryService.addBeneficiaryToProfile({
      ...body,
      bankId: body.bankCode,
    });

    return {
      beneficiary: resp,
    };
  }

  @Post('/profile/remove-beneficiary')
  @ApiResponse({
    type: DeletePayrollBeneficiaryResponseDto,
  })
  @ApiBody({
    type: DeletePayrollBeneficiaryDto,
  })
  async removePayrollBeneficiaryToProfile(
    @Body() body: DeletePayrollBeneficiaryDto,
    @Param('organizationId') organizationId: string,
  ) {
    return this.beneficiaryService.deletePayrollBeneficiary({
      ...body,
    });
  }

  @Patch('/beneficiary')
  @ApiResponse({ 
    type: UpdatePayrollBeneficiaryResponseDto,
  })
  @ApiBody({
    type: UpdatePayrollBeneficiaryDto,
  })
  async updatePayrollBeneficiary(
    @Body() body: UpdatePayrollBeneficiaryDto,
    @Param('organizationId') organizationId: string,
  ) {
    return this.beneficiaryService.updatePayrollBeneficiary({
      ...body,
    });
  }

  //   @Delete('/beneficiary/:profileId/:beneficiaryId')
  //   async removeBeneficiary(
  //     @Param('profileId') profileId: string,
  //     @Param('beneficiaryId') beneficiaryId: string,
  //     @Param('organizationId') organizationId: string,
  //   ) {
  //     return this.beneficiaryService.deletePayrollBeneficiary({
  //       profileId,
  //       beneficiaryId,
  //     });
  //   }

  @Get('/beneficiary/:payrollProfileId')
  async listPayrollBeneficiariesByProfile(
    @Param('payrollProfileId') payrollProfileId: string,
    @Param('organizationId') organizationId: string,
    @Query() query: PaginationQueryDto,
  ) {
    const resp = await this.beneficiaryService.listPayrollBeneficiaries({
      query,
      payrollProfileId,
    });

    return resp;
  }

  @Post('/generate')
  @ApiResponse({
    type: GeneratePayrollResonseDto,
  })
  @ApiBody({
    type: GeneratePayrollDto,
  })
  async generatePayroll(
    @Body() body: GeneratePayrollDto,
    @Param('organizationId') organizationId: string,
  ) {
    const payroll = await this.payrollService.generatePayroll(body);

    return {
      payroll,
    };
  }

  @Post('/update-payroll-status')
  @ApiResponse({
    type: UpdatePayrollStatusResonseDto,
  })
  @ApiBody({
    type: UpdatePayrollStatusDto,
  })
  async updatePayrollStatus(
    @Body() body: UpdatePayrollStatusDto,
    @Param('organizationId') organizationId: string,
  ) {
    await this.payrollService.updatePayrollStatus(body);

    return {};
  }

  @Post('/execute/:payrollId')
  async executePayroll(
    @Param('payrollId') payrollId: string,
    @Param('organizationId') organizationId: string,
  ) {
    await this.payrollService.executePayroll({
      payrollId,
    });
  }

  @Delete('/delete')
  async deletePayroll(
    @Body() body: DeletePayrollDto,
    @Param('organizationId') organizationId: string,
  ) {
    await this.payrollService.deletePayroll(body);
  }
  @ApiResponse({
    type: PayrollSnapshotDto,
  })
  @Get('/by-id/:payrollId')
  async getPayrollById(
    @Param('payrollId') payrollId: string,
    @Param('organizationId') organizationId: string,
  ) {
    const resp = await this.payrollService.getPayrollById({
      id: payrollId,
    });

    return resp;
  }

  @Get('/list/:profileId')
  async listPayrolls(
    @Param('organizationId') organizationId: string,
    @Param('profileId') profileId: string,
    @Query() query: PaginationQueryDto,
  ) {
    const resp = await this.payrollService.listAllPayroll({
      query,
      payrollProfileId: profileId,
    });

    return resp;
  }

  @ApiResponse({
    type: PayrollSnapshotDto,
  })
  @Get('/save-changes/:payrollId')
  async savePayrollChanges(
    @Param('payrollId') payrollId: string,
    @Param('organizationId') organizationId: string,
  ) {
    const resp = await this.payrollService.savePayrollChanges({
      payrollId,
    });

    return resp;
  }

  @ApiResponse({
    type: PayslipSnapshot,
  })
  @Get('/payslip/:payslipId')
  async getPayslipById(
    @Param('payslipId') payslipId: string,
    @Param('organizationId') organizationId: string,
  ) {
    const resp = await this.payrollService.getPayslipById({
      id: payslipId,
    });

    return resp;
  }

  @ApiBody({
    type: RetryPayslipPaymentDto,
  })
  @Post('/payslip/retry')
  async retryPayslipPayment(
    @Body() body: RetryPayslipPaymentDto,
    @Param('organizationId') organizationId: string,
  ) {
    const resp = await this.payrollService.retryPayslipPayment(body);

    return resp;
  }

  @Post('/parameter/activate')
  @ApiResponse({
    type: ActivatePayrollParametersResponseDto,
  })
  @ApiBody({
    type: ActivatePayrollParametersDto,
  })
  async activatePayrollParameters(
    @Body() body: ActivatePayrollParametersDto,
    @Param('organizationId') organizationId: string,
  ) {
    return this.payrollService.activatePayrollParameters(body);
  }

  @Post('/item/add')
  @ApiResponse({
    type: AddPayrollItemResponseDto,
  })
  @ApiBody({
    type: AddPayrollItemDto,
  })
  async addPayrollItem(
    @Body() body: AddPayrollItemDto,
    @Param('organizationId') organizationId: string,
  ) {
    return this.itemAddonService.addPayrollItem(body);
  }

  @Patch('/item/update')
  @ApiResponse({
    type: UpdatePayrollItemResponseDto,
  })
  @ApiBody({
    type: UpdatePayrollItemDto,
  })
  async updatePayrollItem(
    @Body() body: UpdatePayrollItemDto,
    @Param('organizationId') organizationId: string,
  ) {
    return this.itemAddonService.updatePayrollItem(body);
  }

  @ApiResponse({
    type: ListPayrollItemsResponseDto,
  })
  @Get('/item/:payrollProfileId')
  async listPayrollItem(
    @Param('payrollProfileId') payrollProfileId: string,
    @Param('organizationId') organizationId: string,
  ) {
    const resp = await this.itemAddonService.listPayrollItems({
      payrollProfileId: payrollProfileId,
    });

    return {
      items: resp,
    };
  }

  @Delete('/item/remove/:itemId')
  async removePayrollItem(
    @Param('itemId') itemId: string,
    @Param('organizationId') organizationId: string,
  ) {
    return this.itemAddonService.removePayrollItem({
      id: itemId,
    });
  }

  @Post('/addon/add')
  @ApiResponse({
    type: AddPayrollAddonResponseDto,
  })
  @ApiBody({
    type: AddPayrollAddonDto,
  })
  async addPayrollAddon(
    @Body() body: AddPayrollAddonDto,
    @Param('organizationId') organizationId: string,
  ) {
    const addon = await this.itemAddonService.addPayrollAddon(body);

    return {
      addon,
    };
  }

  @Delete('/addon/remove/:addonId')
  async removePayrollAddon(
    @Param('addonId') addonId: string,
    @Param('organizationId') organizationId: string,
  ) {
    await this.itemAddonService.removePayrollAddon({
      id: addonId,
    });
  }

  @Post('/addon/copy')
  @ApiResponse({
    type: CopyPayrollAddonsResponseDto,
  })
  @ApiBody({
    type: CopyPayrollAddonsDto,
  })
  async copyPayrollAddon(
    @Body() body: CopyPayrollAddonsDto,
    @Param('organizationId') organizationId: string,
  ) {
    const payroll = await this.itemAddonService.copyPayrollAddons(body);

    return {
      payroll,
    };
  }

  @Get('/transactions-by-payroll-profile/:payrollProfileId')
  async getTransactionByProfile(
    @Param('payrollProfileId') payrollProfileId: string,
    @Param('organizationId') organizationId: string,
    @Query() query: PaginationQueryDto,
  ) {
    const queryInput = HttpResourceQuery.extractQuery(query);
    const mergedInput = HttpResourceQuery.mergeQueryFilter(queryInput, {
      clientRef: {
        $ilike: `%_${payrollProfileId}_%`,
      },
    });
    const resp = await this.walletTxService.listWalletTransactions({
      queryInput: mergedInput,
    });

    return resp;
  }

  @Get('/transactions-by-payroll-wallet/:payrollWaletId')
  async getTransactionByWallet(
    @Param('payrollWaletId') payrollWaletId: string,
    @Param('organizationId') organizationId: string,
    @Query() query: PaginationQueryDto,
  ) {
    const resp = await this.payrollService.listPayrollWalletTransactions({
      query,
      organizationId,
      walletId: payrollWaletId,
    })

    return resp;
  }

  @ApiResponse({
    type: PayrollWalletBalancesResponseDto,
  })
  @Get('/payroll-wallet-balances/:profileId')
  async getPayrollWalletBalances(
    @Param('profileId') profileId: string,
    @Param('organizationId') organizationId: string,
  ) {
    const resp = await this.payrollService.getPayrollWalletBalances({
      profileId,
    })

    return resp;
  }
}
