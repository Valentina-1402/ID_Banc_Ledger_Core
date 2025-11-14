import {
  BadRequestException,
  Inject,
  Injectable,
  Logger,
  forwardRef,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';

import { jwtConstants } from '../../../../domain/auth/constants';
import {
  IbsFundTransferPayload,
  IbsWalletDetailsDto,
  InviteIbsOrganizationMemberDto,
  RegisterIbsOrganizationDto,
  
} from '../dto/ibs-organization.dto';
import { extname } from 'path';
import { SupabaseFileUploadService } from 'src/core/services/supabase-file-upload.service';
import {
  APP_REPOSITORIES,
  EMPLOYEE_APP_BUCKET_NAME,
  EMPLOYEE_APP_STORAGE_PATH,
} from 'src/core/constants';
import { APP_LABELS } from 'src/core/types/apps';
import { Op } from 'sequelize';
import { AppException, AppInputException } from 'src/core/exceptions';
// import axios from 'axios';
import { IbsOrganizationRepository } from 'src/core/database/repositories/employee/ibs-organization.repo';
import { OrganizationService } from 'src/domain/organization/organization.service';
import { IbsUserService } from '../user/user.service';
import { ORGANIZATION_MEMBER_ROLE, ORGANIZATION_MEMBER_STATUS, IBS_USER_TYPE, IBS_USER_DEVICE_STATUS, IBS_WALLET_TYPE, IBS_BENEFICIARY_ACCOUNT_TYPE, IBS_BENEFICIARY_ACCOUNT_STATUS, IBS_WALLET_TRANSACTION_CATEGORY_STATUS, IBS_PENDING_TRANSACTION_STATUS, IBS_TRANSFER_TYPE } from 'src/core/types/enums';
import { OrganizationRepository } from 'src/core/database/repositories/organization.repo';
import { StringUtil } from 'src/core/utils/string-util';
import { EmailService } from '../../../../domain/notification/email/email.service';
import { UserService } from '../../../../domain/user/user.service';
import { IbsOrganizationMemberRepository } from 'src/core/database/repositories/employee/ibs-organization-member.repo';
import { IBS_MEMBER_STATUS } from 'src/core/database/models/ibs-organization-members';
import { IbsAuthService } from '../auth/auth.service';
import { OtpService } from 'src/domain/notification/otp/otp.service';
import { RoleBasedAccessControlService } from '../rbac/rbac.service';
import { IbsUserDeviceService } from '../device/device.service';
import { WalletService } from 'src/domain/wallet/wallet.service';
import { IbsUserRepository } from 'src/core/database/repositories/employee/ibs-user.repo';
import { sequelizeFactory } from 'src/core/database/util';
import { IbsWalletRepository } from 'src/core/database/repositories/employee/ibs-wallet.repo';
import { PaginationQueryDTO } from 'src/domain/kyc-service/common/pagination';
import { HttpFullQuery, PaginationQueryDto } from 'src/core/utils/paginator/query-dto';
import { PaginatedResponseWithJoins } from 'src/core/types/types';
import { TransactionByWalletDto } from 'src/domain/wallet/dto/wallet.dto';
import { IbsWalletBeneficiaryRepository } from 'src/core/database/repositories/employee/ibs-wallet-beneficiary.repo';
import { IbsWalletTransactionCategoryRepository } from 'src/core/database/repositories/employee/ibs-wallet-transaction-categories.repo';
import { ExternalBankDto, SendMoneyPayloadDto, ibsBusinessWalletDetailsDto } from '../dto/ibs-user.dto';
import * as bcrypt from 'bcryptjs';
import { PayedService } from 'src/domain/wallet/wallet-providers/payed/payed.service';
import { WalletTransactionService } from 'src/domain/wallet/wallet-transaction/wallet-transaction.service';
import { IsNull } from 'sequelize-typescript';
import { IbsAuditRepository } from 'src/core/database/repositories/employee/ibs-audit.repo';
import IbsAuditModel from 'src/core/database/models/ibs-audit.model';



@Injectable()
export class IbsAuditService {
  private readonly logger = new Logger(IbsAuditService.name);
  constructor(
    @Inject(APP_REPOSITORIES.IBS_AUDIT)
    private readonly ibsAuditRepo: IbsAuditRepository,
    
  ) {}

  async getIbsOrganizationAuditLogs(params: {
    ibsOrganizationId: string;
    queryInput: HttpFullQuery;
  }): Promise<PaginatedResponseWithJoins<IbsAuditModel>> {

    if (params.queryInput.filterWithJoin) {
      const filter: Record<string, any> = {
        filter: params.queryInput.filterWithJoin.filter,
        pageNumber: params.queryInput.pageNumber,
        pageSize: params.queryInput.pageSize,
        order: params.queryInput.order,
      };
      return await this.ibsAuditRepo
        .query(filter)
        .join(params.queryInput.filterWithJoin)
        .execute();
    } else {
      const filter: Record<string, any> = {
        filter: params.queryInput.filter,
        pageNumber: params.queryInput.pageNumber,
        pageSize: params.queryInput.pageSize,
        order: params.queryInput.order,
      };
      return await this.ibsAuditRepo.query(filter).execute();
    }
  }

  async createAuditEntry(
    params: {
      ibsOrganizationId: string;
      ibsUserId: string;
      action: string;
    }
    ): Promise<void>  {
      await this.ibsAuditRepo.create({
        ibsOrganizationId: params.ibsOrganizationId,
        ibsUserId: params.ibsUserId,
        action: params.action
      });
  }
}
