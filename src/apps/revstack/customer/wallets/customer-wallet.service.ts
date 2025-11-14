import { Inject, Injectable } from "@nestjs/common";
import { APP_REPOSITORIES } from "src/core/constants";
import UserModel from "src/core/database/models/user.model";
import { RevstackCustomerWalletRepository } from "src/core/database/repositories/revstack/customer/customer-wallet.repo";
import { RevstackCustomerRepository } from "src/core/database/repositories/revstack/customer/customer.repo";
import { RevstackAppOrganizationRepository } from "src/core/database/repositories/revstack/revstack-app-organization.repo";
import { AppInputException } from "src/core/exceptions";
import { APP_LABELS } from "src/core/types/apps";
import { WalletTransactionService } from "src/domain/wallet/wallet-transaction/wallet-transaction.service";
import { WalletService } from "src/domain/wallet/wallet.service";

export interface ICustomerWallet {
  customerWalletId: string;
  customerId: string;
  accountNumber: string;
  ledgerAccountNumber?: string;
  walletId: string;
  nubanAccountNumber?: string;
}

@Injectable()
export class RevstackCustomerWalletService {
  constructor(
    @Inject(APP_REPOSITORIES.REVSTACK_APP_CUSTOMER_WALLET)
    private readonly customerWalletRepo: RevstackCustomerWalletRepository,
    @Inject(APP_REPOSITORIES.REVSTACK_APP_CUSTOMER)
    private readonly customerRepo: RevstackCustomerRepository,
    @Inject(APP_REPOSITORIES.REVSTACK_APP_ORGANIZATION)
    private readonly revstackOrgRepo: RevstackAppOrganizationRepository,
    private readonly walletService: WalletService,
    private readonly walletTransactionService: WalletTransactionService
  ) {}

  async getDepositGrowth(params: { organizationId: string }) {
    const revstackOrg = await this.revstackOrgRepo.findOne({
      where: { id: params.organizationId },
    });

    if (!revstackOrg) throw new AppInputException("Organization not found");
    let childrenOrg: string[] = [];
    if (!revstackOrg.parentOrganization) {
      const children = await this.revstackOrgRepo.findAll({
        where: { parentOrganization: revstackOrg.id },
      });
      childrenOrg = children.map((x) => `'${x.organizationId}'`);
    }
    return this.walletTransactionService.fetchDepositGrowth({
      organizationId: [...childrenOrg, `'${revstackOrg.organizationId}'`],
    });
  }

  async createCustomerWallet(params: {
    customerId: string;
    accountName: string;
    baseOrganizationId: string;
  }): Promise<ICustomerWallet> {
    const customer = await this.customerRepo.findOne({
      where: {
        id: params.customerId,
      },
      include: [UserModel],
    });

    if (!customer) {
      throw new AppInputException("Invalid customer ID");
    }

    if (!customer.user) {
      throw new AppInputException("User not found for this customer");
    }

    const existingCustomerWallet = await this.customerWalletRepo.findOne({
      where: {
        customerId: params.customerId,
      },
    });

    if (existingCustomerWallet) {
      throw new AppInputException("Wallet already exist for this customer");
    }

    const wallet = await this.walletService.createNubanOrInternalWalletOnDev({
      accountName: params.accountName,
      ownerId: customer.user.id,
      currency: 'NGN',
      organizationId: params.baseOrganizationId,
      appId: APP_LABELS.REVSTACK_APP,
    });
    const customerWallet = await this.customerWalletRepo.create({
      customerId: params.customerId,
      walletId: wallet.walletId,
      organizationId: customer.organizationId,
      userId: customer.user.id,
      owner: customer.isKycVerified ? "customer" : "organization",
    });
    return {
      ...wallet,
      customerWalletId: customerWallet.id,
      customerId: customer.id,
    };
  }

  async getRevstackCustomerWallets (customerId: string){
    return await this.customerWalletRepo.findAll({
      where: {
        customerId,
      },
    });
  }

  async getCustomerWallets(customerId: string) {
    const customerWallets = await this.customerWalletRepo.findAll({
      where: {
        customerId,
      },
    });

    const wallets = await Promise.all(
      customerWallets.map(async (cusWallet) => {
        const wallet = await this.walletService.getUserAccountByWalletId(
          cusWallet.walletId
        );
        return {
          ...wallet,
          customerWalletId: cusWallet.id,
          customerId: cusWallet.customerId,
          nubanAccountNumber: wallet.walletProviders[0]?.providerAccountNumber,
          ledgerAccountNumber: wallet.walletProviders[0]?.providerAccountNumber,
          walletId: cusWallet.walletId,
          accountName: wallet.accountName,
          userId: cusWallet.userId,
          organizationId: cusWallet.organizationId,
          owner: cusWallet.owner,
        };
      })
    );

    return this.sortWallets(wallets);
  }

  private  sortWallets(data: any) {
    return data.sort((a:any, b:any) => {
      const isCustomerA = a.accountName
        .toLowerCase()
        .startsWith("customer - ");
      const isCustomerB = b.accountName
        .toLowerCase()
        .startsWith("customer - ");

      // Place accounts prefixed with "Customer - " at the top
      if (isCustomerA && !isCustomerB) return -1;
      if (!isCustomerA && isCustomerB) return 1;
      return 0; // No sorting if neither or both are prefixed
    });
  }

  async getActiveCustomerWalletByCustomerId(customerId: string) {
    const customerWallet = await this.customerWalletRepo.findOne({
      where: {
        customerId,
      },
    });

    if (!customerWallet) {
      throw new AppInputException("Invalid customer wallet ID");
    }

    const wallet = await this.walletService.getUserAccountByWalletId(
      customerWallet.walletId
    );

    return {
      ...wallet,
      customerWalletId: customerWallet.id,
      customerId: customerWallet.customerId,
      nubanAccountNumber: wallet.walletProviders[0]?.providerAccountNumber,
      ledgerAccountNumber: wallet.walletProviders[0]?.providerAccountNumber,
      walletId: customerWallet.walletId,
      accountName: wallet.accountName,
      userId: customerWallet.userId,
      organizationId: customerWallet.organizationId,
      owner: customerWallet.owner,
    };
  }

  async getCustomerWallet(customerWalletId: string) {
    const customerWallet = await this.customerWalletRepo.findOne({
      where: {
        id: customerWalletId,
      },
    });

    if (!customerWallet) {
      throw new AppInputException("Invalid customer wallet ID");
    }

    const wallet = await this.walletService.getUserAccountByWalletId(
      customerWallet.walletId
    );

    return {
      ...wallet,
      customerWalletId: customerWallet.id,
      customerId: customerWallet.customerId,
      nubanAccountNumber: wallet.walletProviders[0]?.providerAccountNumber,
      ledgerAccountNumber: wallet.walletProviders[0]?.providerAccountNumber,
      walletId: customerWallet.walletId,
      accountName: customerWallet.wallet.accountName,
      userId: customerWallet.userId,
      organizationId: customerWallet.organizationId,
      owner: customerWallet.owner,
    };
  }

  async getCustomerWalletByCustomerId(
    organizationId: string,
    customerId: string,
    walletId: string
  ) {
    const customerWallet = await this.customerWalletRepo.findOne({
      where: {
        organizationId,
        customerId,
        walletId,
      },
    });

    if (!customerWallet) {
      throw new AppInputException("Invalid customer wallet ID");
    }

    const wallet = await this.walletService.getUserAccountByWalletId(
      customerWallet.walletId
    );

    return {
      ...wallet,
      customerWalletId: customerWallet.id,
      customerId: customerWallet.customerId,
      nubanAccountNumber: wallet.walletProviders[0]?.providerAccountNumber,
      ledgerAccountNumber: wallet.walletProviders[0]?.providerAccountNumber,
      walletId: customerWallet.walletId,
      accountName: wallet.accountName,
      userId: customerWallet.userId,
      organizationId: customerWallet.organizationId,
      owner: customerWallet.owner,
    };
  }

  async updateCustomerWallet(params: {
    customerWalletId: string;
    accountName?: string;
    owner?: "customer" | "organization";
  }) {
    const customerWallet = await this.customerWalletRepo.findOne({
      where: {
        id: params.customerWalletId,
      },
    });

    if (!customerWallet) {
      throw new AppInputException("Invalid customer wallet ID");
    }

    const wallet = await this.walletService.updateWallet({
      walletId: customerWallet.walletId,
      accountName: params.accountName,
    });

    const newCustomerWallet = await customerWallet.update({
      owner: params.owner ? params.owner : customerWallet.owner,
    });
    return {
      ...wallet,
      customerWalletId: customerWallet.id,
      customerId: customerWallet.customerId,
      owner: newCustomerWallet.owner,
    };
  }
}
