import { Inject, Injectable } from '@nestjs/common';
import { APP_REPOSITORIES } from 'src/core/constants';
import WalletOverdraftProfileModel from 'src/core/database/models/wallet-overdraft-profile';
import { UserRepository } from 'src/core/database/repositories/user.repo';
import { WalletOverdraftProfileRepository } from 'src/core/database/repositories/wallet-overdraft-profile.repo';
import { WalletOverdraftRepository } from 'src/core/database/repositories/wallet-overdraft.respo';
import { AppInputException } from 'src/core/exceptions';
import { PaginatedResponseWithJoins } from 'src/core/types/types';
import { HttpFullQuery } from 'src/core/utils/paginator/query-dto';
import { StringUtil } from 'src/core/utils/string-util';
import { WalletService } from '../wallet.service';
import { WalletOverdraftService } from './wallet-overdraft.service';

@Injectable()
export class WalletOverdraftProfileService {
  constructor(
    @Inject(APP_REPOSITORIES.WALLET_OVERDRAFT)
    private readonly walletOverdraftRepo: WalletOverdraftRepository,
    @Inject(APP_REPOSITORIES.WALLET_OVERDRAFT_PROFILE)
    private readonly walletOverdraftProfileRepo: WalletOverdraftProfileRepository,
    @Inject(APP_REPOSITORIES.USER)
    private readonly userRepo: UserRepository,

    private readonly overdraftService: WalletOverdraftService,
    private readonly walletService: WalletService,
  ) {}

  async createOverdraftProfile(params: {
    name: string;
    description?: string;
    moratoriumPeriod: number;
    interestRate: number;
    negativeLimit: number;
    callbackUrl?: string;
  }): Promise<WalletOverdraftProfileModel> {
    if(params.callbackUrl) {
      StringUtil.validateCallbackUrl(params.callbackUrl)
    }

    const poolAccountUser = await this.userRepo.findOne({
      where: {
        email: 'overdraft_profile@idbanc.com'
      }
    });

    if(!poolAccountUser) {
      throw new AppInputException('Overdraft pool account user not found')
    }

    const profile = await this.walletOverdraftProfileRepo.create(params);

    const poolWallet = await this.walletService.createWallet({
      currency: 'NGN',
      accountName: `${params.name} OD Pool wallet`,
      ownerId: poolAccountUser.id,
    });

    const interestRevenue = await this.walletService.createWallet({
      currency: 'NGN',
      accountName: `${params.name} OD Interest Revenue wallet`,
      ownerId: poolAccountUser.id,
    });

    profile.overdraftPoolWalletId = poolWallet.walletId;
    profile.interestRevenueWalletId = interestRevenue.walletId;

    if(params.callbackUrl) {
      profile.callbackUrl = params.callbackUrl;
    }

    await profile.save();

    return profile;
  }

  async listOverdraftWalletProfiles(params: {
    queryInput: HttpFullQuery;
  }): Promise<PaginatedResponseWithJoins<WalletOverdraftProfileModel>> {
    if (params.queryInput.filterWithJoin) {
      return await this.walletOverdraftProfileRepo
        .query({
          filter: params.queryInput.filterWithJoin.filter,
          pageNumber: params.queryInput.pageNumber,
          pageSize: params.queryInput.pageSize,
          order: params.queryInput.order,
        })
        .join(params.queryInput.filterWithJoin)
        .execute();
    } else {
      return await this.walletOverdraftProfileRepo
        .query({
          filter: params.queryInput.filter,
          pageNumber: params.queryInput.pageNumber,
          pageSize: params.queryInput.pageSize,
          order: params.queryInput.order,
        })
        .execute();
    }
  }

  async getOverdraftProfileById(params: {
    profileId: string;
  }): Promise<{
    id: string;
    name: string;
    description?: string;
    moratoriumPeriod: number;
    interestRate: number;
    negativeLimit: number;
    overdraftPoolWalletId?: string;
    interestRevenueWalletId?: string;
    overdraftPoolWalletBalance: number;
    overdraftInterestRevenueBalance: number;
    callbackUrl?: string;
  }> {
    const profile = await this.walletOverdraftProfileRepo.findByPk(params.profileId);

    if(!profile) {
      throw new AppInputException('Invalid overdraft profile Id')
    }

    const revenueWallet = await this.walletService.getUserAccountByWalletId(profile.interestRevenueWalletId ?? '')
    const poolWallet = await this.walletService.getUserAccountByWalletId(profile.overdraftPoolWalletId ?? '')

    return {
      id: profile.id,
      name: profile.name,
      description: profile.description,
      moratoriumPeriod: profile.moratoriumPeriod,
      interestRate: profile.interestRate,
      negativeLimit: profile.negativeLimit,
      overdraftPoolWalletId: profile.overdraftPoolWalletId,
      interestRevenueWalletId: profile.interestRevenueWalletId,
      overdraftPoolWalletBalance: Number(poolWallet.balance),
      overdraftInterestRevenueBalance: Number(revenueWallet.balance),
      callbackUrl: profile.callbackUrl ?? undefined,
    }
  }

  async updateOverdraftProfile(params: {
    overdraftProfileId: string;
    name?: string;
    description?: string;
    moratoriumPeriod?: number;
    interestRate?: number;
    negativeLimit?: number;
  }): Promise<WalletOverdraftProfileModel> {
    const profile = await this.walletOverdraftProfileRepo.findByPk(
      params.overdraftProfileId,
    );

    if (!profile) {
      throw new AppInputException('Invalid profile ID');
    }

    if (params.name) {
      profile.name = params.name;
    }

    if (params.description) {
      profile.description = params.description;
    }

    if (params.interestRate) {
      profile.interestRate = params.interestRate;
    }

    if (params.moratoriumPeriod) {
      profile.moratoriumPeriod = params.moratoriumPeriod;
    }

    if (params.negativeLimit) {
      profile.negativeLimit = params.negativeLimit;
    }

    await profile.save();

    return profile;
  }

  async assignProfileToWallet(params: {
    walletId: string;
    profileId: string;
  }): Promise<void> {
    const profile = await this.walletOverdraftProfileRepo.findByPk(
      params.profileId,
    );

    if (!profile) {
      throw new AppInputException('Invalid overdraft profile ID');
    }

    const overdraft = await this.overdraftService.activateOverdraft({
      walletId: params.walletId,
    });

    overdraft.profileId = params.profileId;

    await overdraft.save();
  }

  async unAssignProfileFromWallet(params: { walletId: string }): Promise<void> {
    const overdraft = await this.walletOverdraftRepo.findOne({
      where: {
        walletId: params.walletId,
      },
    });

    if (!overdraft) {
      throw new AppInputException('Provided Wallet is not an overdraft wallet');
    }

    if (overdraft.profileId) {
      overdraft.set('profileId', null);
      await overdraft.save();
    }
  }
}
