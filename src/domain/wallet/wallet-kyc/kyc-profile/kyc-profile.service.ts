/* eslint-disable @typescript-eslint/no-explicit-any */
import { Inject, Injectable } from "@nestjs/common";
import { APP_REPOSITORIES } from "src/core/constants";
import { KycCustomerWalletProfileRepository } from "src/core/database/repositories/kyc-customer-wallet-profile.repo";
import { UserRepository } from "src/core/database/repositories/user.repo";
import { WalletRepository } from "src/core/database/repositories/wallet.repo";
import { AppInputException } from "src/core/exceptions";
import { ConfirmAddressVerificationDto, CreateOrganizationKycProfileDto, CreateUserKycProfileDto, GetOrganizationKycProfileDto, GetUserKycProfileDto, UpgradeUserKycProfileDto } from "./dto";
import { CUSTOMER_TYPE, TIER_LEVELS, UPGRADE_REQUEST_STATUS } from "../../../kyc-service/common/enums";
import { QoreIdService, QoreIdVerificationStatus } from "../qore-id/qore-id.service";
import { VerificationResponseDto } from "../qore-id/dto";
import { OrganizationRepository } from "src/core/database/repositories/organization.repo";
import KycCustomerWalletProfileModel from "src/core/database/models/kyc-customer-profile.model";
import { WALLET_LIMIT_TIERS } from "../../constants";
import { WalletKycRepository } from "src/core/database/repositories/wallet-kyc.repo";
import WalletKycModel from "src/core/database/models/wallet-kyc.model";
import { WALLET_KYC_REQUEST_STATUS, WALLET_KYC_TIER_LEVELS, WALLET_KYC_TYPE } from "src/core/types/enums/kyc.service.enums";
import { WalletProfileRepository } from "src/core/database/repositories/wallet-profile.repo";
import { WalletProviderLinksRepository } from "src/core/database/repositories/wallet-provider-links.repo";
import { PaginatedResponseWithJoins } from "src/core/types/types";
import { HttpFullQuery } from "src/core/utils/paginator/query-dto";

@Injectable()
export class KycProfileService {
  constructor(
    @Inject(APP_REPOSITORIES.USER)
    private readonly userRepository: UserRepository,
    @Inject(APP_REPOSITORIES.WALLET)
    private readonly walletRepo: WalletRepository,
    @Inject(APP_REPOSITORIES.WALLET_PROVIDER_LINKS)
    private readonly walletProviderRepo: WalletProviderLinksRepository,
    @Inject(APP_REPOSITORIES.KYC_CUSTOMER_WALLET_PROFILE)
    private readonly kycProfileRepo: KycCustomerWalletProfileRepository,
    private qoreIdService: QoreIdService,
    @Inject(APP_REPOSITORIES.ORGANIZATION)
    private readonly organizationRepository: OrganizationRepository,

    @Inject(APP_REPOSITORIES.WALLET_KYC)
    private readonly walletKycRepo: WalletKycRepository,
    @Inject(APP_REPOSITORIES.WALLET_PROFILE)
    private readonly walletProfileRepo: WalletProfileRepository,
  ) {}

  async createUserKycProfile(params: CreateUserKycProfileDto) {
    const { user } = await this.validateCustomerInfo(params);

    const allowedIdTypes = ['BVN', 'NIN']; // for TIER ONE
    if (!allowedIdTypes.includes(params.idType.toUpperCase())) {
        throw new AppInputException('Invalid ID type. Allowed types are BVN or NIN');
    }

    const namePayload = {
        firstName: user.firstName ?? params.firstName ?? '',
        lastName: user.lastName ?? params.lastName ?? '',
        customerReference: user.emailAddress ?? user.phoneNumber,
    };

    if (namePayload.firstName === '' || namePayload.lastName === '') {
        throw new AppInputException('First name and last name is required');
    }

    let walletKyc: WalletKycModel | null =  null;
    walletKyc = await this.walletKycRepo.findOne({
        where: {
            userId: params.userId
        }
    });

    if(!walletKyc) {
        const kycData: any = {
            userId: params.userId,
            type: WALLET_KYC_TYPE.USER,
            firstName: params.firstName,
            lastName: params.lastName,
            kycLevel: WALLET_KYC_TIER_LEVELS.TIER_ONE,
            status: WALLET_KYC_REQUEST_STATUS.PENDING
        };

        if(params.idType.toUpperCase() === 'NIN') {
            kycData.nin = params.idNumber
        } else {
            kycData.bvn = params.idNumber
        }

        walletKyc = await this.walletKycRepo.create(kycData);

        if(!walletKyc) {
            throw new AppInputException('Unable to create wallet kyc info')
        }
    }

    return walletKyc;
  }

  async createUserKycInfo(params: {
    userId: string;
    idType: string;
    idNumber: string;
    firstName?: string;
    lastName?: string;
}): Promise<string> {
    const user = await this.userRepository.findOne({
        where: { id: params.userId },
    });
    
    if (!user) throw new AppInputException('User does not exist');

    const allowedIdTypes = ['BVN', 'NIN']; // for TIER ONE
    if (!allowedIdTypes.includes(params.idType.toUpperCase())) {
        throw new AppInputException('Invalid ID type. Allowed types are BVN or NIN');
    }

    const namePayload = {
        firstName: user.firstName ?? params.firstName ?? '',
        lastName: user.lastName ?? params.lastName ?? '',
        customerReference: user.emailAddress ?? user.phoneNumber,
    };

    if (namePayload.firstName === '' || namePayload.lastName === '') {
        throw new AppInputException('First name and last name is required');
    }

    let walletKyc: WalletKycModel | null =  null;
    
    walletKyc = await this.walletKycRepo.findOne({
        where: {
            userId: params.userId,
        }
    });

    if(walletKyc) {
        return walletKyc.id;
    } else {
        const kycData: any = {
            userId: params.userId,
            type: WALLET_KYC_TYPE.USER,
            firstName: params.firstName,
            lastName: params.lastName,
            kycLevel: WALLET_KYC_TIER_LEVELS.TIER_ONE,
            status: WALLET_KYC_REQUEST_STATUS.APPROVED
        };

        if(params.idType.toUpperCase() === 'NIN') {
            kycData.nin = params.idNumber
        } else {
            kycData.bvn = params.idNumber
        }

        walletKyc = await this.walletKycRepo.create(kycData);

        if(!walletKyc) {
            throw new AppInputException('Unable to create wallet kyc info')
        }

        return walletKyc.id;
    }
  }

  async createGenericKyc(params: {
    tier: WALLET_KYC_TIER_LEVELS
  }): Promise<WalletKycModel> {
    const walletKyc = await this.walletKycRepo.create({
        type: WALLET_KYC_TYPE.GENERIC,
        kycLevel: WALLET_KYC_TIER_LEVELS.TIER_ONE,
        status: WALLET_KYC_REQUEST_STATUS.APPROVED
    });

    if(!walletKyc) {
        throw new AppInputException('Unable to create wallet kyc info')
    }

    return walletKyc
  }

  async upgradeUserKycProfile(params: UpgradeUserKycProfileDto) {
    const { user } = await this.validateCustomerInfo(params);
    const walletKyc = await this.walletKycRepo.findOne({
        where: {
            userId: user.id,
        }
    });

    if(!walletKyc) {
        throw new AppInputException('Customer KYC does not exists, please create one.');
    }

    if(walletKyc.kycLevel === WALLET_KYC_TIER_LEVELS.TIER_ONE) {
        // UPDATE TO TIER 2
        if (!params.idType) throw new AppInputException('ID type is required for TIER TWO');
        if (!params.idNumber) throw new AppInputException('ID number is required for TIER TWO');
        // do tier two upgrade
        const allowedIdTypes = ['LICENSE', 'PASSPORT']; // for TIER TWO
        if (!allowedIdTypes.includes(params.idType.toUpperCase())) throw new AppInputException('Invalid ID type. Allowed types are LICENSE or PASSPORT');
        
        walletKyc.kycLevel = WALLET_KYC_TIER_LEVELS.TIER_TWO;
        walletKyc.status = WALLET_KYC_REQUEST_STATUS.PENDING;
        const profile = await this.walletProfileRepo.findByTagName('TIER_2');

        // if(profile) {
        //     wallet.profileId = profile.id;
        //     await wallet.save();
        // }

        switch (params.idType.toUpperCase()) {
            case 'LICENSE':
                // profileStatus = await this.qoreIdService.verifyDriversLicense({
                //     idNumber: params.idNumber,
                //     ...namePayload,
                // });
                walletKyc.driverLicense = {
                    idNumber: params.idNumber
                  }
                walletKyc.changed('driverLicense', true);
                await walletKyc.save();
                break;
    
            case 'PASSPORT':
                // profileStatus = await this.qoreIdService.verifyPassport({
                //     passportNumber: params.idNumber,
                //     ...namePayload,
                // });
                walletKyc.internationalPassport = {
                    passportNumber: params.idNumber
                  }
                walletKyc.changed('internationalPassport', true);
                await walletKyc.save();
                break;
        }
    } else if(walletKyc.kycLevel === WALLET_KYC_TIER_LEVELS.TIER_TWO) {
        // UPGRADE TO TIER 3
        if (!params.address) {
            throw new AppInputException('Address is required for TIER THREE');
        }
        // profileStatus = await this.qoreIdService.verifyAddress({
        //     ...params.address,
        //     ...namePayload,
        // });
        walletKyc.kycLevel = WALLET_KYC_TIER_LEVELS.TIER_THREE;
        walletKyc.status = WALLET_KYC_REQUEST_STATUS.PENDING;
        walletKyc.address = {
            stateName: params.address.stateName,
            cityName: params.address.city,
            lgaName: params.address.lgaName,
            streetName: params.address.street,
            phoneNumber: params.address.phone,
          }
        walletKyc.changed('internationalPassport', true);
        await walletKyc.save();

        // const profile = await this.walletProfileRepo.findByTagName('TIER_3');

        // if(profile) {
        //     wallet.profileId = profile.id;
        //     await wallet.save();
        // }
    } else {
        throw new AppInputException('Wallet customer already upgraded to TIER 3')
    }

    const profileStatus = {
        status: 'successful',
        summary: {},
        id: walletKyc.id,
    }

    return profileStatus;
  }

  async createOrganizationKycProfile(params: CreateOrganizationKycProfileDto) {
    const organization = await this.organizationRepository.findByPk(params.organizationId);

    if (!organization) throw new AppInputException('Organization does not exist');

    const walletKyc = await this.walletKycRepo.findOne({
        where: {
            organizationId: organization.id,
            type: WALLET_KYC_TYPE.ORGANIZATION,
        }
    });

    if (walletKyc) {
        throw new AppInputException('Organization KYC Profile already exists');
    }

    const cacNumber = params.rcNumber ?? organization.cacRegistrationNumber;

    if (!cacNumber) {
        throw new AppInputException('CAC registration number is required');
    }

    const user = await this.userRepository.findOne({
        where: { id: organization.ownerId },
    });

    if (!user) throw new AppInputException('User does not exist');

    await this.walletKycRepo.create({
        userId: organization.ownerId,
        organizationId: params.organizationId,
        type: WALLET_KYC_TYPE.ORGANIZATION,
        // firstName: params.firstName,
        // lastName: params.lastName,
        kycLevel: WALLET_KYC_TIER_LEVELS.TIER_THREE,
        address: {
            stateName: '',
            cityName: '', // params.address.city,
            lgaName: '', // params.address.lgaName,
            streetName: '', // params.address.street,
            rcNumber: cacNumber,
            businessName: organization.name,
            businessType: params.businessType,
            phoneNumber: organization.phone,
          },
        businessInfo: params.businessInfo,
          status: WALLET_KYC_REQUEST_STATUS.PENDING,
    });

    return {
        status: 'successful'
    };
  }

async getCurrentUserKycProfile(params: GetUserKycProfileDto): Promise<{
    walletKyc?: WalletKycModel,
    hasNuban: boolean;
}> {
    const wallet = await this.walletRepo.findByPk(params.walletId);

    if (!wallet) throw new AppInputException('Wallet does not exist or belong to this user');

    const nuban = await this.walletProviderRepo.findOne({
        where: {
            accountNumber: wallet.accountNumber,
        }
    });
    const hasNuban = nuban === null;

    if(wallet.kycId) {
        const profile = await this.walletKycRepo.findByPk(wallet.kycId);

        if (!profile) {
            throw new AppInputException('KYC Profile does not exist');
        }

        return {
            walletKyc: profile,
            hasNuban,
        }
    } else if(wallet.profileId) {
        const walletProfile = await this.walletProfileRepo.findByPk(wallet.profileId);

        if (!walletProfile) {
            throw new AppInputException('Wallet Profile does not exist');
        }

        if(!walletProfile.kycId) {
            throw new AppInputException('Wallet has no kyc profile')
        }

        const kyc = await this.walletKycRepo.findByPk(walletProfile.kycId);

        if(!kyc) {
            throw new AppInputException('Wallet has no kyc profile')
        }

        return {
            walletKyc: kyc,
            hasNuban
        }
    }

    return {
        hasNuban,
    }

    // if(!wallet.kycId) {
    //     throw new AppInputException('Wallet has no kyc profile')
    // }

    // const profile = await this.walletKycRepo.findByPk(wallet.kycId);

    // if (profile) {
    //    //  throw new AppInputException('KYC Profile does not exist');
    //    return profile
    // }
  }

  async getUserKycProfileByUserId(userId: string): Promise<WalletKycModel | undefined> {
    const profile = await this.walletKycRepo.findOne({
        where: {
            userId,
        }
    });

    if (profile) {
        return profile
    }
  }

  async getOrganizationKycProfile(params: GetOrganizationKycProfileDto) {
    const organization = await this.organizationRepository.findOne({
        where: { id: params.organizationId },
    });

    if (!organization) throw new AppInputException('Organization does not exist');

    // const wallet = await this.walletRepo.findOne({
    //     where: { id: params.walletId, },
    // });

    // if (!wallet) throw new AppInputException('Wallet does not exist');

    const kycProfile = await this.walletKycRepo.findOne({
        where: {
            organizationId: params.organizationId,
            type: WALLET_KYC_TYPE.ORGANIZATION,
        },
    });

    if (!kycProfile) {
        throw new AppInputException('Organization KYC Profile does not exists');
    }

    const walletProfile = await this.walletProfileRepo.findOne({
        where: {
            tag: organization.id,
        }
    });

    // if(wallet.kycId !== kycProfile.id) {
    //     throw new AppInputException('Given wallet does not have organization kyc profile');
    // }

    return {
        kycProfile,
        walletProfile
    };
  }

  async reConfirmAddressVerification(params: ConfirmAddressVerificationDto) {
    // let profile: KycCustomerWalletProfileModel | any;

    // if (params.userId) {

    //     profile = await this.getCurrentUserKycProfile({ walletId: params.walletId });
    //     if (profile?.profileLevel !== TIER_LEVELS.TIER_THREE) throw new AppInputException('KYC Profile is not at Tier 3');
    //     if (profile?.status === UPGRADE_REQUEST_STATUS.APPROVED) return profile;

    // } else if (params.organizationId) {
    //     const profileData = await this.getOrganizationKycProfile({ organizationId: params.organizationId });
    //     if (profileData.kycProfile?.status === UPGRADE_REQUEST_STATUS.APPROVED) return profile;
    // }

    // if (!profile) throw new AppInputException('KYC Profile does not exist');

    // const verification = await this.qoreIdService.manuallyVerifyAddressStatus({
    //     customerReference: profile.customerReference,
    //     verificationId: profile.verificationId,
    // });

    // if (verification.status.toUpperCase() !== QoreIdVerificationStatus.VERIFIED.toUpperCase()) return verification;
    // profile.status = UPGRADE_REQUEST_STATUS.APPROVED;
    // profile.dateCompleted = new Date();
    // await profile.save();

    // return profile;

    return {}
  }

  async getCurrentUserKycLevel(params: GetUserKycProfileDto): Promise<{
    level: keyof  typeof WALLET_LIMIT_TIERS,
    limit: {
        MAXIMUM_BALANCE: number,
        MAXIMUM_SINGLE_DEPOSIT: number,
        MAXIMUM_TRANSFER_AND_WITHDRAWAL: number,
        DAILY_CUMULATIVE_DEBIT: number,
      }
  }> {
    const kycProfile = await this.getCurrentUserKycProfile(params)
  
      if(!kycProfile.walletKyc && kycProfile.hasNuban) {
        throw new AppInputException('KYC profile not found for user');
      }

      const kycLevel = kycProfile.walletKyc?.kycLevel ?? WALLET_KYC_TIER_LEVELS.TIER_INFINITE;
  
      // TODO: uncomment
    //   if(kycProfile.status !== WALLET_KYC_REQUEST_STATUS.APPROVED) { 
    //     throw new AppInputException('KYC profile is not yet approved for user');
    //   }

      const level = this.toLimitkey(kycLevel) 
      return {
        level,
        limit: WALLET_LIMIT_TIERS[level]
      };
  }

  async listWalletKyc(params: {
    queryInput: HttpFullQuery;
  }): Promise<PaginatedResponseWithJoins<WalletKycModel>> {
    if (params.queryInput.filterWithJoin) {
      return await this.walletKycRepo
        .query({
          filter: params.queryInput.filterWithJoin.filter,
          pageNumber: params.queryInput.pageNumber,
          pageSize: params.queryInput.pageSize,
          order: params.queryInput.order,
        })
        .join(params.queryInput.filterWithJoin)
        .execute();
    } else {
      return await this.walletKycRepo
        .query({
          filter: params.queryInput.filter,
          pageNumber: params.queryInput.pageNumber,
          pageSize: params.queryInput.pageSize,
          order: params.queryInput.order,
        })
        .execute();
    }
  }

  async approveKycRequest(params: {
    kycId: string;
  }): Promise<void> {
    const kyc = await this.walletKycRepo.findByPk(params.kycId);

    if(!kyc) {
        throw new AppInputException('Invalid kyc Id')
    }

    if(kyc.status === WALLET_KYC_REQUEST_STATUS.APPROVED) {
        throw new AppInputException('KYC already approved')
    }

    if(kyc.type === WALLET_KYC_TYPE.ORGANIZATION) {
        this.validateBusinessKyc(kyc)

        const organization = await this.organizationRepository.findByPk(kyc.organizationId)

        if(!organization) {
            throw new AppInputException('Invalid organization ID')
        }

        const profile = await this.walletProfileRepo.create({
            name: `Wallet Profile - ${organization.name}`,
            description: `Wallet Profile - ${organization.name}`,
            tag: organization.id,
        });

        profile.kycId = kyc.id;
        kyc.status = WALLET_KYC_REQUEST_STATUS.APPROVED;

        await kyc.save()
        await profile.save()
    } else if(kyc.type === WALLET_KYC_TYPE.USER) {
        switch(kyc.kycLevel) {
            case WALLET_KYC_TIER_LEVELS.TIER_ONE:
                this.validateLevel1(kyc);
                kyc.status = WALLET_KYC_REQUEST_STATUS.APPROVED;
                await kyc.save()
                break;
            case WALLET_KYC_TIER_LEVELS.TIER_TWO:
                this.validateLevel2(kyc);
                kyc.status = WALLET_KYC_REQUEST_STATUS.APPROVED;
                await kyc.save()
                break;
            case WALLET_KYC_TIER_LEVELS.TIER_THREE:
                this.validateLevel3(kyc)
                kyc.status = WALLET_KYC_REQUEST_STATUS.APPROVED;
                await kyc.save()
                break;
        }
    }

  }

  async validateOrganizationWalletProfile(params: {
    walletProfileId: string;
  }): Promise<void> {
    const walletProfile = await this.walletProfileRepo.findByPk(params.walletProfileId);

    if(!walletProfile) {
        throw new AppInputException('Invalid wallet Profile Id')
    }

    if(!walletProfile.kycId) {
        throw new AppInputException('Wallet profile must have a valid kyc')
    }

    const kyc = await this.walletKycRepo.findByPk(walletProfile.kycId)

    if(!kyc) {
        throw new AppInputException("Invalid kyc profile ID")
    }

    if(kyc.type !== WALLET_KYC_TYPE.ORGANIZATION) {
        throw new AppInputException('Wallet profile kyc must be of type organization')
    }
  }

  private async validateCustomerInfo(params: { userId: string; }) {
    const user = await this.userRepository.findOne({
      where: { id: params.userId },
    });
    if (!user) throw new AppInputException('User does not exist');
    // const wallet = await this.walletRepo.findOne({
    //   where: { id: params.walletId, ownerId: params.userId },
    // });
    // if (!wallet) throw new AppInputException('Wallet does not exist or belong to this user');

    // const nuban = await this.walletProviderRepo.findOne({
    //     where: {
    //         accountNumber: wallet.accountNumber,
    //     }
    // });

    return { user, };
  }

  private validateLevel1(kyc: WalletKycModel): void {
    if(!kyc.firstName && !kyc.lastName) {
        throw new AppInputException("First Name and Last Name is required for kyc level 1")
    }

    if(!kyc.bvn && !kyc.nin) {
        throw new AppInputException("BVN or NIN must be set for level 1 kyc")
    }
  }

  private validateLevel2(kyc: WalletKycModel): void {
    this.validateLevel1(kyc);
    
    if(kyc.driverLicense && !kyc.driverLicense.idNumber) {
        throw new AppInputException("Driver license ID number required")
    } else if(kyc.internationalPassport && !kyc.internationalPassport.passportNumber) {
        throw new AppInputException("Passport Number cannot be empty")
    } else {
        throw new AppInputException("First Name and Last Name is required for kyc level 1")
    }
  }

  private validateLevel3(kyc: WalletKycModel): void {
    this.validateLevel2(kyc);
    
    if(!kyc.address) {
        throw new AppInputException("Verified Address required for level kyc")
    }
  }

  private validateBusinessKyc(kyc: WalletKycModel): void {
    this.validateLevel3(kyc);

    if(!kyc.organizationId) {
        throw new AppInputException("Organization ID missing")
    }
    
    if(!kyc.businessInfo) {
        throw new AppInputException("Business Info missing")
    }
  }

  private toLimitkey(
    level: WALLET_KYC_TIER_LEVELS,
  ): keyof typeof WALLET_LIMIT_TIERS {
    // const TIER_ONE_LIMIT = 50000;
    // const TIER_TWO_LIMIT = 500000;
    // const TIER_THREE_LIMIT = 5000000;

    switch(level) {
        case WALLET_KYC_TIER_LEVELS.TIER_ONE:
            return 'TIER_ONE';
        case WALLET_KYC_TIER_LEVELS.TIER_TWO:
            return 'TIER_TWO';
        case WALLET_KYC_TIER_LEVELS.TIER_THREE:
            return 'TIER_THREE';
        default:
            return 'NONE'
    }
  }
}