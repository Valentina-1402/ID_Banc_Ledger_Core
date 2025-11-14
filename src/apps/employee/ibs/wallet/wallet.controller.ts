import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Query,
  UseFilters,
  Patch,
  Inject,
  BadRequestException,
} from '@nestjs/common';
import {
  ApiBody,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiSecurity,
  ApiTags,
} from '@nestjs/swagger';
import { BaseAppExceptionsFilter } from 'src/core/exceptions';
import {
  AddIbsWalletCategoryToTransactionDto,
  AddMemoToIbsWalletTransactionDto,
  CreateIbsWalletBeneficiaryDTO,
  CreateIbsWalletDTO,
  CreateIbsWalletTransactionCategoryDto,
  IbsFundTransferPayload,
  UpdateIbsWalletTransactionCategoryDto,
  UpdateIbsWalletTransactionToCategoryDto,
  UpdateMemoToIbsWalletTransactionDto,
} from '../dto/ibs-organization.dto';
import { IbsOrganizationService } from '../organization/organization.service';
import { OrganizationService } from 'src/domain/organization/organization.service';
import { StatementService } from 'src/domain/statement/statement.service';
import { successResponse } from 'src/core/http/responses/common.response';
import { APP_REPOSITORIES } from 'src/core/constants';
import { PaginatedResponseWithJoins } from 'src/core/types/types';
import {
  PaginationQueryDto,
} from 'src/core/utils/paginator/query-dto';
import { SendMoneyPayloadDto, verifyBeneficiaryDTO } from '../dto/ibs-user.dto';
import { IbsOrganizationRepository } from 'src/core/database/repositories/employee/ibs-organization.repo';
import { IbsWalletService } from './wallet.service';
import { TransactionByWalletDto } from 'src/domain/wallet/dto/wallet.dto';
import { QueryStatementWithRangeDto } from 'src/domain/statement/dto/statement.dto';


@Controller('app/employee/ibs')
@UseFilters(BaseAppExceptionsFilter)
@ApiTags('app/employee/ibs')
@ApiSecurity({
  'x-api-key': [],
})
export class IbsWalletController {
  constructor(
    private readonly ibsOrgService: IbsOrganizationService,
    private readonly orgService: OrganizationService,
    private readonly ibsWalletService: IbsWalletService,
    private readonly statementService: StatementService,
    @Inject(APP_REPOSITORIES.IBS_ORGANIZATION)
    private readonly ibsOrganizationRepo: IbsOrganizationRepository,

  ) {}

  @Post('wallet/create/:ibsOrganizationId')
  @ApiParam({
    type: String,
    name: 'ibsOrganizationId',
  })
  @ApiBody({
    type: CreateIbsWalletDTO,
    description: 'Create New IBS Wallet',
  })
  async createIbsOrganizationWallet(
    @Param('ibsOrganizationId') ibsOrganizationId: string,
    @Body() body: CreateIbsWalletDTO,
  ) {
    
    const ibsOrganization = await this.ibsOrganizationRepo.findOne({
      where: { id: ibsOrganizationId },
    });

    if (!ibsOrganization)
      throw new BadRequestException('ibs organization not found');

    const coreOrgData = await this.orgService.findById(ibsOrganization.organizationId);

    if (!coreOrgData)
      throw new BadRequestException('core organization not found');

    const wallet = await this.ibsWalletService.createOrgWallet(
      {
        ibsOrganizationId : ibsOrganization.id, 
        walletType : body.walletType, 
        ownerId : coreOrgData.ownerId,
        accountName : ibsOrganization.companyName,
        coreOrgId : ibsOrganization.organizationId,
        orgName : ibsOrganization.companyName
      }
    )

    return successResponse(wallet);
  }

  @Get('wallets/:ibsOrganizationId')
  @ApiParam({
    type: String,
    name: 'ibsOrganizationId',
  })
  async getOrganizationWallets(
    @Param('ibsOrganizationId') ibsOrganizationId: string
    ) {
    const wallets = await this.ibsWalletService.getIbsOrganizationWallets({ibsOrganizationId});

    return successResponse(wallets);
  }

  @Get('wallet/:ibsWalletId')
  @ApiParam({
    type: String,
    name: 'ibsWalletId',
  })
  async getWalletDetails(
    @Param('ibsWalletId') ibsWalletId: string
    ) {
    const wallet = await this.ibsWalletService.getWalletDetails({ibsWalletId});

    return successResponse(wallet);
  }

  @Get('wallet/transactions/:accountNumber')
  async getWalletTransactions(
    @Param('accountNumber') accountNumber: string,
    @Query() query: PaginationQueryDto,
  ): Promise<PaginatedResponseWithJoins<TransactionByWalletDto>> {
    return this.ibsWalletService.getTransactionsByAccountNumber({
      query,
      accountNumber,
    });
  }

  @Post('wallet/create-beneficiary/:ibsOrganizationId')
  @ApiParam({
    type: String,
    name: 'ibsOrganizationId',
  })
  @ApiBody({
    type: CreateIbsWalletBeneficiaryDTO,
    description: 'Create New IBS Wallet Beneficiary',
  })
  async createIbsOrganizationWalletBeneficiary(
    @Param('ibsOrganizationId') ibsOrganizationId: string,
    @Body() body: CreateIbsWalletBeneficiaryDTO,
  ) {
    
    const ibsOrganization = await this.ibsOrganizationRepo.findOne({
      where: { id: ibsOrganizationId },
    });

    if (!ibsOrganization)
      throw new BadRequestException('ibs organization not found');

    const wallet = await this.ibsWalletService.createNewBeneficiary(
      {
        ibsOrganizationId : ibsOrganization.id, 
        ibsAccountType : body.ibsAccountType, 
        accountNumber : body.accountNumber,
        accountName : body.accountName,
        bankName : body.bankName ?? "",
        bankCode : body.bankCode ?? ""
      }
    )

    return successResponse(wallet);
  }

  @Patch('wallet/beneficiary/verify/:ibsOrganizationId')
  @ApiOperation({ description: 'Verify Benficiary' })
  @ApiParam({ name: 'ibsOrganizationId', type: String })
  @ApiBody({
    type: verifyBeneficiaryDTO,
    description: 'Verify Benficiary',
  })
  async verifyBeneficiary(
    @Param('ibsOrganizationId') ibsOrganizationId: string, 
    @Body() body: verifyBeneficiaryDTO
    ) {
    const beneficiary = await this.ibsWalletService.verifyNewBeneficiaryOtp( body.walletBeneficiaryId,
      body.otpId, body.otpCode, ibsOrganizationId
    );
    return successResponse(beneficiary, {
      message: 'Beneficiary Status Updated',
    });
  }

  @Post('wallet/external/transfer')
  @ApiParam({
    type: String,
    name: 'ibsOrganizationId',
  })
  @ApiBody({
    type: SendMoneyPayloadDto,
    description: 'Create New External Wallet Transaction',
  })
  async createExternalWalletTransaction(
    @Body() body: SendMoneyPayloadDto,
  ) {
    
    const ibsOrganization = await this.ibsOrganizationRepo.findOne({
      where: { id: body.ibsOrganizationId },
    });

    if (!ibsOrganization)
      throw new BadRequestException('ibs organization not found');

    const transaction = await this.ibsWalletService.sendMoneyFromBusinessWallet(body)

    return successResponse(transaction);
  }

  @Post('wallet/internal/transfer')
  @ApiBody({
    type: IbsFundTransferPayload,
    description: 'Create New Internal Wallet Transaction',
  })
  async transferFunds(@Body() body: IbsFundTransferPayload) {
    const resp = await this.ibsWalletService.transferFunds(body);

    return successResponse(resp);
  }

  @Get('wallet/transaction-categories/:ibsOrganizationId/:ibsWalletId')
  @ApiParam({
    type: String,
    name: 'ibsOrganizationId',
  })
  @ApiParam({
    type: String,
    name: 'ibsWalletId',
  })
  async getWalletTransactionCategories(
    @Param('ibsOrganizationId') ibsOrganizationId: string,
    @Param('ibsWalletId') ibsWalletId: string
    ) {
    const wallet = await this.ibsWalletService.getIbsOrganizationWalletTransactionCategories({ibsOrganizationId, ibsWalletId});

    return successResponse(wallet);
  }

  @Get('wallet/beneficiaries/:ibsOrganizationId')
  @ApiParam({
    type: String,
    name: 'ibsOrganizationId',
  })
  async getOrganizationBeneficiaries(
    @Param('ibsOrganizationId') ibsOrganizationId: string,
    ) {
    const getOrgBeneficiaries = await this.ibsWalletService.getOrgBeneficiaries({ibsOrganizationId});

    return successResponse(getOrgBeneficiaries);
  }

  @Post('wallet/transaction-category/create/:ibsWalletId')
  @ApiParam({
    type: String,
    name: 'ibsWalletId',
  })
  @ApiBody({
    type: CreateIbsWalletTransactionCategoryDto,
    description: 'Create New IBS Wallet Transaction Category',
  })
  async createWalletTransactionCategory(
    @Param('ibsWalletId') ibsWalletId: string,
    @Body() body: CreateIbsWalletTransactionCategoryDto,
  ) {

    const walletTransactionCategory = await this.ibsWalletService.createIbsWalletTransactionCategory(
      {
        ibsOrganizationId : body.IbsOrganizationId, 
        ibsWalletId, 
        categoryTitle : body.categoryTitle
      }
    )

    return successResponse(walletTransactionCategory);
  }

  @Patch('wallet/transaction-category/update/:ibsWalletId')
  @ApiParam({
    type: String,
    name: 'ibsWalletId',
  })
  @ApiBody({
    type: UpdateIbsWalletTransactionCategoryDto,
    description: 'Update IBS Wallet Transaction Category',
  })
  async updateWalletTransactionCategory(
    @Param('ibsWalletId') ibsWalletId: string,
    @Body() body: UpdateIbsWalletTransactionCategoryDto,
  ) {

    const walletTransactionCategory = await this.ibsWalletService.updateIbsWalletTransactionCategory(
      {
        ibsOrganizationId : body.IbsOrganizationId, 
        ibsWalletId, 
        categoryTitle : body.categoryTitle,
        status : body.status,
        ibsWalletTransactionCategoryId : body.ibsWalletTransactionCategoryId
      }
    )

    return successResponse(walletTransactionCategory);
  }

  @Post('wallet/transaction/category/add/:transactionId')
  @ApiParam({
    type: String,
    name: 'transactionId',
  })
  @ApiBody({
    type: AddIbsWalletCategoryToTransactionDto,
    description: 'Add IBS Wallet Category to Transaction',
  })
  async addWalletTransactionToCategory(
    @Param('transactionId') transactionId: string,
    @Body() body: AddIbsWalletCategoryToTransactionDto,
  ) {

    const walletTransactionCategory = await this.ibsWalletService.addIbsWalletCategoryToTransaction(
      {
        transactionId, 
        categoryId : body.categoryId
      }
    )

    return successResponse(walletTransactionCategory);
  }

  @Patch('wallet/wallet-transaction-category/update/:transactionId')
  @ApiParam({
    type: String,
    name: 'transactionId',
  })
  @ApiBody({
    type: UpdateIbsWalletTransactionToCategoryDto,
    description: 'Update IBS Wallet Transaction to Category',
  })
  async updateWalletTransactionToCategory(
    @Param('transactionId') transactionId: string,
    @Body() body: UpdateIbsWalletTransactionToCategoryDto,
  ) {

    const walletTransactionCategory = await this.ibsWalletService.updateIbsWalletCategoryToTransaction(
      {
        ibsWalletTransactionToCategoryId : body.ibsWalletTransactionToCategoryId, 
        transactionId, 
        categoryId : body.categoryId
      }
    )

    return successResponse(walletTransactionCategory);
  }

  @Post('wallet/transaction/memo/add/:transactionId')
  @ApiParam({
    type: String,
    name: 'transactionId',
  })
  @ApiBody({
    type: AddMemoToIbsWalletTransactionDto,
    description: 'Add Memo to IBS Wallet Transaction',
  })
  async addMemoToWalletTransaction(
    @Param('transactionId') transactionId: string,
    @Body() body: AddMemoToIbsWalletTransactionDto,
  ) {

    const walletTransactionMemo = await this.ibsWalletService.addMemoToIbsWalletTransaction(
      {
        transactionId, 
        memo : body.memo
      }
    )

    return successResponse(walletTransactionMemo);
  }

  @Patch('wallet/transaction/memo/update/:transactionId')
  @ApiParam({
    type: String,
    name: 'transactionId',
  })
  @ApiBody({
    type: UpdateMemoToIbsWalletTransactionDto,
    description: 'Update IBS Wallet Transaction Memo',
  })
  async updateMemoToWalletTransaction(
    @Param('transactionId') transactionId: string,
    @Body() body: UpdateMemoToIbsWalletTransactionDto,
  ) {

    const walletTransactionMemo = await this.ibsWalletService.updateMemoToIbsWalletTransaction(
      {
        transactionMemoId : body.transactionMemoId,
        transactionId, 
        memo : body.memo
      }
    )

    return successResponse(walletTransactionMemo);
  }

  @Get('/wallet/statement/generate/:accountNumber')
  @ApiParam({
    type: String,
    name: 'accountNumber',
  })
  @ApiQuery({
    type: String,
    name: 'startDate',
    required: true,
  })
  @ApiQuery({
    type: String,
    name: 'endDate',
    required: true,
  })
  async generateV3StatementWithRange(
    @Query() query: QueryStatementWithRangeDto,
    @Param('accountNumber') accountNumber: string,
  ) {
    const response = await this.statementService.generateV3Statement(
      accountNumber,
      query,
      {
        title: 'IBS Statement',
      }
    );
    return successResponse(response);
  }

  @Post('pin/:coreUserId')
  @ApiParam({
    type: String,
    name: 'coreUserId',
    description: 'A valid core user ID',
  })
  @ApiBody({
    type: String,
    description: 'IBS User Pin',
  })
  async createUserPin(
    @Body('pin') pin: string,
    @Param('coreUserId') coreUserId: string,
  ) {
    const response = await this.ibsWalletService.createPin(coreUserId, pin);

    return successResponse(response);
  }

}



export interface IbsWalletTransfer {
  coreUserId : string;
  transactionPin: string;
  toAccountNumber: string;
  fromAccountNumber: string;
  amount: number;
  memo?: string;
  ownerId?: string;
  organizationId?: string;
  externalRef?: string;
  clientRef?: string;
  posSettlementTag?: string;
  serviceCharge?: {
    creditAccountNumber: string;
    chargeAmount: number;
  };
}
