import { Inject, Injectable } from '@nestjs/common';
import { AppException, AppInputException } from 'src/core/exceptions';
import { WalletTransactionRepresentation } from 'src/core/types/models/wallet.representation';
import { WalletService } from 'src/domain/wallet/wallet.service';
import {
  BusinessWalletTransafer,
  CreateCustomerWalletDTO,
  CustomerAppAggregateWalletBalanceQueryDto,
  CustomerAppAggregateWalletBalanceQueryResponseDto,
  CustomerWalletFreezeActivityDto,
} from '../dto/wallet.dto';
import { OrganizationService } from 'src/domain/organization/organization.service';
import {
  InvoiceService,
  InvoiceStatus,
} from 'src/domain/invoice/invoice.service';
import { APP_REPOSITORIES } from 'src/core/constants';
import { RevstackAppInvoiceTransactionsRepository } from 'src/core/database/repositories/revstack/revstack-app-invoice-transactions.repo';
import { CustomerAppWalletRepository } from 'src/core/database/repositories/customer/customer-app-wallet.repo';
import { RevstackCustomerWalletRepository } from 'src/core/database/repositories/revstack/customer/customer-wallet.repo';
import { CustomerAppCustomerRepository } from 'src/core/database/repositories/customer/customer-app-customer.repo';
import { RevstackCustomerRepository } from 'src/core/database/repositories/revstack/customer/customer.repo';
import { WalletTransactionService } from 'src/domain/wallet/wallet-transaction/wallet-transaction.service';
import { HttpFullQuery } from 'src/core/utils/paginator/query-dto';
import { NfcCardsService } from 'src/domain/cards/nfc.service';
import { WalletRepository } from 'src/core/database/repositories/wallet.repo';
import { WalletStatus } from 'src/core/types/enums';
import { APP_LABELS } from 'src/core/types/apps';
import { NfcCardsRepository } from 'src/core/database/repositories/nfc-cards.repo';

@Injectable()
export class CustomerAppWalletService {
  constructor(
    @Inject(APP_REPOSITORIES.CUSTOMER_APP_CUSTOMERS)
    private readonly customerRepo: CustomerAppCustomerRepository,
    @Inject(APP_REPOSITORIES.CUSTOMER_APP_WALLETS)
    private readonly customerWalletRepo: CustomerAppWalletRepository,
    @Inject(APP_REPOSITORIES.REVSTACK_APP_CUSTOMER_WALLET)
    private readonly RevstackCustomerWalletRepo: RevstackCustomerWalletRepository,
    @Inject(APP_REPOSITORIES.REVSTACK_APP_CUSTOMER)
    private readonly revstackCustomerRepo: RevstackCustomerRepository,
    @Inject(APP_REPOSITORIES.REVSTACK_APP_INVOICE_TRANSACTIONS)
    private readonly revstackInvoiceTransactionsRepo: RevstackAppInvoiceTransactionsRepository,
    private readonly walletService: WalletService,
    private readonly walletTransactionService: WalletTransactionService,
    private readonly cardService: NfcCardsService,
    private readonly invoiceService: InvoiceService,
    private readonly organizationService: OrganizationService,
    @Inject(APP_REPOSITORIES.WALLET)
    private readonly walletRepo: WalletRepository,
    @Inject(APP_REPOSITORIES.NFC_CARD)
    private readonly nfcCardRepository: NfcCardsRepository,
  ) {}

  async createCustomerWallet(params: CreateCustomerWalletDTO) {
    const customer = await this.customerRepo.findOne({
      where: { id: params.customerId },
    });

    if (!customer) throw new AppInputException('Customer not found');

   

    const revstackCustomer = await this.revstackCustomerRepo.findOne({
      where: { id: customer.customerId },
    });

    if (!revstackCustomer)
      throw new AppInputException('Customer not found on Revstack');

     //check if customer wallet exists
     const walletExists = await this.RevstackCustomerWalletRepo.findOne({
      where: {customerId: params.customerId}
    })

    if(walletExists) throw new AppInputException('Wallet exists already for this customer');


 
    const wallet = await this.walletService.createNubanOrInternalWalletOnDev({
      accountName: params.accountName,
      ownerId: revstackCustomer.userId,
      currency: 'NGN',
      organizationId: params.organizationId,
      appId: APP_LABELS.CUSTOMER_APP,
      walletConfig: {
        accountPrefix: '822',
        generateExtraLedgerAccounts: true,
      },
    });

    const revstackCustomerWallet = await this.RevstackCustomerWalletRepo.create(
      {
        customerId: revstackCustomer.id,
        walletId: wallet.walletId,
        organizationId: revstackCustomer.organizationId,
        userId: revstackCustomer.userId,
        owner: 'customer',
      },
    );

    const customerWallet = await this.customerWalletRepo.create({
      walletId: wallet.walletId,
      revstackCustomerWalletId: revstackCustomerWallet.id,
      customerId: params.customerId,
    });

    return {
      id: customerWallet.id,
      walletId: customerWallet.walletId,
      revstackWalletId: customerWallet.revstackWalletId,
      customerId: customer.id,
      accountNumber: wallet.accountNumber,
      nubanAccountNumber: wallet.nubanAccountNumber,
    };
  }

  async getCustomerWalletTransactions(
    queryFilter: HttpFullQuery,
    params: { cardId: string; userId: string },
  ): Promise<{
    data: WalletTransactionRepresentation[];
    total: number;
    totalRecords: number;
    page: number;
  }> {
    const card = await this.cardService.getCardById(params.cardId);

    if (!card) throw new AppInputException('Card is invalid or does not exist');

    const transactions =
      await this.walletTransactionService.listWalletTransactionsOld(
        queryFilter,
        {
          ownerId: card.userId,
          organizationId: card.organizationId,
        },
      );

    return transactions;
  }

  async businessWalletTransafer(params: BusinessWalletTransafer): Promise<{
    successful: boolean;
    txId: string;
  }> {
    const card = await this.cardService.getCardById(params.cardId);

    if (!card) throw new AppInputException('Card is invalid or does not exist');

    const organization = await this.organizationService.findById(
      card?.organizationId ?? '',
    );

    const organizationWallet = await this.walletService.getUserAccount(
      params.organizationAccountNumber,
    );

    if (organization?.id !== organizationWallet.organizationId)
      throw new AppInputException(
        'Account Number does not belong to the organization',
      );
    const transaction = await this.walletService.walletToWalletTransfer({
      fromAccountNumber: params.userAccountNumber,
      toAccountNumber: organizationWallet.accountNumber,
      amount: params.amount,
    });

    return transaction;
  }

  async businessWalletTransaferWithInvoice(
    params: BusinessWalletTransafer,
    invoiceId: string,
  ): Promise<{
    successful: boolean;
    txId: string;
  }> {
    const card = await this.cardService.getCardById(params.cardId);

    if (!card) throw new AppInputException('Card is invalid or does not exist');

    const organization = await this.organizationService.findById(
      card.organizationId ?? '',
    );

    if (!organization) throw new AppInputException('Organization not found!');

    const organizationWallet = await this.walletService.getUserAccount(
      params.organizationAccountNumber,
    );

    if (organization.id !== organizationWallet.organizationId)
      throw new AppInputException(
        'Account Number does not belong to the organization',
      );
    const transaction = await this.walletService.walletToWalletTransfer({
      fromAccountNumber: params.userAccountNumber,
      toAccountNumber: organizationWallet.accountNumber,
      amount: params.amount,
    });

    if (!transaction.successful)
      throw new AppException('Transaction was unsuccessful');

    const invoice = await this.invoiceService.findInvoiceById(invoiceId);
    await this.invoiceService.updateInvoice(invoice.id, {
      status: InvoiceStatus.PAID,
      organizationId: organization.id,
    });

    await this.revstackInvoiceTransactionsRepo.create({
      invoiceId,
      transactionId: transaction.txId,
      date: Date.now(),
    });

    return transaction;
  }

  async freezeAndUnfreezeWallet(params: CustomerWalletFreezeActivityDto) {
    const findCustomer = await this.customerRepo.findOne({
      where: {
        cardId: params.cardId,
      },
    });
    if (!findCustomer)
      throw new AppInputException('Card Pan not associated with a customer.');
    const customer = await this.revstackCustomerRepo.findOne({
      where: {
        id: findCustomer.customerId,
      },
    });
    if (!customer) throw new AppInputException('Customer does not exits.');

    const card = await this.nfcCardRepository.findOne({
      where: {
        id: params.cardId,
        userId: customer.userId,
      },
    });

    if (!card) throw new AppException('Nfc Card not linked to this customer.');

    const wallet = await this.walletRepo.findByPk(card.walletId);

    if (!wallet)
      throw new AppInputException('Customer wallet could not found.');

    const status =
      params.freezeWallet === true ? WalletStatus.BLOCKED : WalletStatus.ACTIVE;

    if (wallet.status == status) {
      return wallet;
    }

    await this.walletService.setAccountStatus({
      accountNumber: wallet.accountNumber,
      status,
    });

    wallet.status = status;
    return wallet;
  }

  async sumWalletBalances(
    params: CustomerAppAggregateWalletBalanceQueryDto,
  ): Promise<CustomerAppAggregateWalletBalanceQueryResponseDto> {
    return this.walletService.sumVirtualBalance({
      ...params,
      appId: APP_LABELS.CUSTOMER_APP,
    });
  }
}
