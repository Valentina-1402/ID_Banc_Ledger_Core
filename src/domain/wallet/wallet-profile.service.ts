import { Inject, Injectable } from "@nestjs/common";
import { APP_REPOSITORIES } from "src/core/constants";
import WalletProfileModel from "src/core/database/models/wallet-profile.model";
import { WalletProfileRepository } from "src/core/database/repositories/wallet-profile.repo";
import { WalletRepository } from "src/core/database/repositories/wallet.repo";
import { AppInputException } from "src/core/exceptions";
import { DEFAULT_PROFILE_TAGS } from "./constants";
import { HttpFullQuery } from "src/core/utils/paginator/query-dto";
import { PaginatedResponseWithJoins } from "src/core/types/types";
import { WalletKycRepository } from "src/core/database/repositories/wallet-kyc.repo";
import { WALLET_KYC_TYPE } from "src/core/types/enums/kyc.service.enums";

@Injectable()
export class WalletProfileService {
    constructor(@Inject(APP_REPOSITORIES.WALLET_PROFILE)
    private readonly walletProfileRepo: WalletProfileRepository,
    @Inject(APP_REPOSITORIES.WALLET)
    private readonly walletRepo: WalletRepository,
    @Inject(APP_REPOSITORIES.WALLET_KYC)
    private readonly walletKycRepo: WalletKycRepository,
    ) {}

    async createProfile(params: {
        uniqueTag?: string;
        name: string;
        description?: string;
    }): Promise<WalletProfileModel> {
        const profile = await this.walletProfileRepo.create({
            name: params.name,
            description: params.description,
            tag: params.uniqueTag,
        });

        return profile;
    }

    async updateWalletProfile(params: {
        profileId: string;
        name?: string;
        description?: string;
        kycId?: string;
    }): Promise<WalletProfileModel> {
        const profile = await this.walletProfileRepo.findByPk(params.profileId);

        if(!profile) {
            throw new AppInputException('Invalid profile ID')
        }

        if(params.name) {
            profile.name = params.name
        }

        if(params.description) {
            profile.description = params.description;
        }

        if(params.kycId) {
            const kyc = await this.walletKycRepo.findByPk(params.kycId);

            if(!kyc) {
                throw new AppInputException('Invalid kyc ID')
            }

            if(kyc.type !== WALLET_KYC_TYPE.GENERIC) {
                throw new AppInputException('KYC must be generic in type')
            }

            profile.kycId = kyc.id;
        }

        await profile.save();

        return profile;
    }

    async addWalletToProfile(params: {
        uniqueTag?: string;
        profileId?: string;
        walletId: string;
    }): Promise<void> {
        if(!params.uniqueTag && !params.profileId) {
            throw new AppInputException('One of uniqueTag or profileId is expected')
        }

        const wallet = await this.walletRepo.findByPk(params.walletId);

        if(!wallet) {
            throw new AppInputException('Invalid wallet ID')
        }

        let profile: WalletProfileModel | null;

        if(params.profileId) {
            profile = await this.walletProfileRepo.findByPk(params.profileId);
        } else {
            profile = await this.walletProfileRepo.findOne({
                where: {
                    tag: params.uniqueTag,
                }
            });
        }

        if(!profile) {
            throw new AppInputException('Profile not found')
        }

        wallet.profileId = profile.id;
        await wallet.save()
    }

    async removeWalletFromProfile(params: {
        uniqueTag?: string;
        profileId?: string;
        walletId: string;
    }): Promise<void> {
        if(!params.uniqueTag && !params.profileId) {
            throw new AppInputException('One of uniqueTag or profileId is expected')
        }

        const wallet = await this.walletRepo.findByPk(params.walletId);

        if(!wallet) {
            throw new AppInputException('Invalid wallet ID')
        }

        let profile: WalletProfileModel | null;

        if(params.profileId) {
            profile = await this.walletProfileRepo.findByPk(params.profileId);
        } else {
            profile = await this.walletProfileRepo.findOne({
                where: {
                    tag: params.uniqueTag,
                }
            });
        }

        if(!profile) {
            throw new AppInputException('Profile not found')
        }

        if(wallet.profileId !== profile.id) {
            throw new AppInputException('Wallet does not belong to the given profile')
        }

        wallet.set('profileId', null);
        await wallet.save()
    }

    async isAddedToDefaultProfile(params: {
        walletId: string;
    }): Promise<{
        addedToDefaultProfile: boolean;
        profileId?: string;
        profileName?: string;
        profileTag?: string;
    }> {
        const wallet = await this.walletRepo.findByPk(params.walletId);

        if(!wallet) {
            throw new AppInputException('Invalid wallet ID')
        }

        if(!wallet.profileId) {
            return {
                addedToDefaultProfile: false,
            }
        }

        const profile = await this.walletProfileRepo.findByPk(wallet.profileId);

        if(!profile) {
            throw new AppInputException('Invalid profile ID')
        }

        return {
            addedToDefaultProfile: Object.keys(DEFAULT_PROFILE_TAGS).includes(profile.tag ?? ''),
            profileId: profile.id,
            profileName: profile.name,
            profileTag: profile.tag
        }

    }

    async listWalletProfiles(params: {
        queryInput: HttpFullQuery;
      }): Promise<PaginatedResponseWithJoins<WalletProfileModel>> {
        if (params.queryInput.filterWithJoin) {
          return await this.walletProfileRepo
            .query({
              filter: params.queryInput.filterWithJoin.filter,
              pageNumber: params.queryInput.pageNumber,
              pageSize: params.queryInput.pageSize,
              order: params.queryInput.order,
            })
            .join(params.queryInput.filterWithJoin)
            .execute();
        } else {
          return await this.walletProfileRepo
            .query({
              filter: params.queryInput.filter,
              pageNumber: params.queryInput.pageNumber,
              pageSize: params.queryInput.pageSize,
              order: params.queryInput.order,
            })
            .execute();
        }
    }

}