/* eslint-disable @typescript-eslint/no-explicit-any */
import { Inject } from '@nestjs/common';
import { APP_REPOSITORIES } from 'src/core/constants';
import { RevstackCustomerCardRepository } from 'src/core/database/repositories/revstack/customer/customer-card.repo';
import { NfcCardsService } from 'src/domain/cards/nfc.service';
import { PosTerminalService } from 'src/domain/pos-terminal/pos-terminal.service';
import { PosTransactionService } from 'src/domain/pos-terminal/pos-transaction/pos-transaction.service';
import { UserService } from 'src/domain/user/user.service';
import { WalletService } from 'src/domain/wallet/wallet.service';
import { RevstackCustomerService } from '../customer.service';
import { AppInputException } from 'src/core/exceptions';
import NfcCardsModel from 'src/core/database/models/nfc-cards.model';
import { CardStatus } from 'src/core/types/enums/cards.enums';
import * as bcrypt from 'bcryptjs';
import { TransactionLimitService } from 'src/domain/transaction-limit/transaction-limit.service';
import { AssignCardToCustomerDto } from '../dtos/index.dto';
import { RevstackAppPaymentRepository } from 'src/core/database/repositories/revstack/revstack-app-payment.repo';
import { NfcCardsRepository } from 'src/core/database/repositories/nfc-cards.repo';
import { RevstackOrganizationService } from '../../organization/organization.service';
import { QUEUED_POS_TRANSACTION_TYPE } from 'src/core/types/enums/pos.enums';

export class RevstackCustomerCardService {
  constructor(
    private readonly cardService: NfcCardsService,
    private readonly walletService: WalletService,
    private readonly posTerminalService: PosTerminalService,
    private readonly posTransactionService: PosTransactionService,
    private readonly userService: UserService,
    private readonly revstackOrgService: RevstackOrganizationService,
    @Inject(APP_REPOSITORIES.REVSTACK_APP_CUSTOMER_CARD)
    private readonly customerCardRepo: RevstackCustomerCardRepository,
    private readonly customerService: RevstackCustomerService,
    private readonly transactionLimitService: TransactionLimitService,
    @Inject(APP_REPOSITORIES.REVSTACK_APP_PAYMENT)
    private readonly paymentRepository: RevstackAppPaymentRepository,
    @Inject(APP_REPOSITORIES.NFC_CARD)
    private readonly nfcCardRepository: NfcCardsRepository,
  ) {}

  async connectCustomerCard(
    organizationId: string,
    params: {
      cardId: string;
      walletId: string;
      customerId: string;
    },
  ): Promise<void> {
    const customer = await this.customerService.getCustomerById(
      params.customerId,
    );

    if (!customer) {
      throw new AppInputException('Invalid customer ID');
    }

    const card = await this.cardService.getCardById(params.cardId);

    if (!card) {
      throw new AppInputException('Invalid card');
    }
    if (card.status == CardStatus.ACTIVE)
      throw new AppInputException('This card is currently assigned to a user.');

    if (card.status != CardStatus.UNASSIGNED)
      throw new AppInputException(
        'This card cannot be assigned to a user. Card status need to be unassigned.',
      );

    const customerCard = await this.customerCardRepo.findOne({
      where: {
        cardId: params.cardId,
      },
    });

    if (customerCard) {
      await this.customerCardRepo.destroy({
        where: {
          cardId: params.cardId,
        },
      });
    }

    const baseOrg = await this.revstackOrgService.baseOrganization(organizationId)
    if(!baseOrg) throw new AppInputException('Base organization does not exist');

    await this.customerCardRepo.create({
      cardId: params.cardId,
      customerId: params.customerId,
      organizationId: baseOrg.id,
      userId: customer.userId,
      walletId: params.walletId,
    });

    await this.cardService.assignCardToUser({
      userId: customer.userId,
      cardId: params.cardId,
      walletId: params.walletId,
      organizationId: baseOrg.id,
    });
  }

  async disconnectCustomerCard(cardId: string): Promise<void> {
    const card = await this.cardService.getCardById(cardId);

    if (!card) {
      throw new AppInputException('Invalid card');
    }

    if (card.status != CardStatus.ACTIVE)
      throw new AppInputException('This card is not currently assigned.');

    const customerCard = await this.customerCardRepo.findOne({
      where: {
        cardId: card.id,
      },
    });

    if (customerCard) {
      await this.customerCardRepo.destroy({
        where: {
          cardId,
        },
      });
    }

    if (card.userId) {
      await this.cardService.unAssignCardFromUser({
        userId: card.userId ?? '',
        cardId,
      });
    }
  }

  async getCustomerCardByCardId(cardId: string) {
    return this.customerCardRepo.findOne({
      where: {
        cardId,
      },
      include: [NfcCardsModel],
    });
  }

  async chargeCustomerCard(params: {
    amount: number;
    cardId: string;
    eposTerminalId: string;
    memo?: string;
    transactionPin: string;
    userId: string;
    customerId: string;
    percentageDiscount?: number;
  }, queued = false) {
    const card = await this.cardService.getCardById(params.cardId);

    if (!card) {
      throw new AppInputException('Invalid card');
    }

    if (!card.walletId) {
      throw new AppInputException('Card not assigned to any wallet');
    }

    if (card.status !== CardStatus.ACTIVE) {
      throw new AppInputException('Card not activated');
    }

    if (card.userId !== params.userId) {
      throw new AppInputException('Card not assigned to user');
    }

    const hashedPin = await this.userService.getUserHashedPin({
      userId: card.userId,
      pin: params.transactionPin,
    });

    if (!hashedPin) {
      // throw new AppInputException('user pin not found')
      return {
        isTransactionPinSet: false,
        transactionInfo: null,
      };
    }

    const isValidPin = bcrypt.compareSync(params.transactionPin, hashedPin);

    if (!isValidPin) {
      throw new AppInputException('Invalid transaction PIN!!!');
    }

    const posTerminalOrganizationId =
      await this.posTerminalService.getPosTerminalOrganization(
        params.eposTerminalId,
      );

    if (!posTerminalOrganizationId) {
      throw new AppInputException('Invalid epos terminal');
    }

    // TODO: ensure to uncomment
    // const customer = await this.customerService.getOrganizationCustomerById(
    //   organizationId,
    //   posTerminalOrganizationId,
    //   params.customerId,
    // );

    // if (!customer) {
    //   throw new AppInputException('customer belong to this organization');
    // }

    const limit = await this.transactionLimitService.exceedsTransactionLimit({
      amount: params.amount,
      cardId: card.id,
      memo: params.memo
    });

    if (limit.card) {
      throw new AppInputException('Transaction Limit Exceeded!!!');
    }

    let amount = params.amount;
    const percentageData = {
      percentageDiscount: 0,
      totalAmount: params.amount,
      discountedAmount: 0,
      discountValue: 0,
    };

    if (params.percentageDiscount) {
      if (params.percentageDiscount < 0 || params.percentageDiscount > 100) {
        throw new AppInputException('Invalid discount amount');
      }

      const discountAmount = Math.round(
        (params.amount * params.percentageDiscount) / 100,
      );
      amount = params.amount - discountAmount;
      percentageData.discountValue = discountAmount;
      percentageData.percentageDiscount = params.percentageDiscount;
      percentageData.discountedAmount = amount;
    } else {
      percentageData.discountValue = 0;
      percentageData.discountedAmount = amount;
    }

    const pload = {
      terminalId: params.eposTerminalId,
      amount: params.amount,
      cardPan: card.pan,
      outflowWalletId: card.walletId,
      payload: params,
      paymentProcessorName: 'revstack_app_nfc_processor',
      serviceCharge: {
        serviceChargeName: 'revstack_app_nfc_charge',
        shouldChargeOrganization: true,
      },
      metaData: percentageData,
      discount:
        percentageData.discountValue > 0
          ? {
              discountValue: percentageData.discountValue,
              totalAmount: percentageData.totalAmount,
              memo: `Cashback of N${percentageData.discountValue} to ${card.pan}`,
            }
          : undefined,
    };
    let resp: any;

    if(queued) {
      resp = await this.posTransactionService.qhandleNfcCardTransaction({
        ...pload,
        organizationName: '',
        queuedTxType: QUEUED_POS_TRANSACTION_TYPE.REVSTACK_APP_NFC_CHARGE,
      });
    } else {
      resp = await this.posTransactionService.handleNfcCardTransaction(pload);
    }


    // record payment transaction
    if (params.customerId) {
      this.paymentRepository
        .create({
          amountReceived: params.amount,
          customerId: params.customerId,
          eposTerminalId: params.eposTerminalId,
          memo: params.memo,
          percentageDiscount: params.percentageDiscount,
          transactionId: resp.posTxId,
          paymentMethod: 'CARD',
          userId: params.userId,
          organizationId: card.organizationId,
          paymentDate: new Date(),
        })
        .catch((err) => {
          console.log('error creating payment transaction', err);
        });
    }

    return {
      isTransactionPinSet: true,
      transactionInfo: resp,
    };
  }

  async assignCustomerCard(params: AssignCardToCustomerDto) {
    const card = await this.cardService.getUnassignedCardByPan(params.cardPan);

    if (card.organizationId !== params.organizationId)
      throw new AppInputException('Card not issued by the organization');

    await this.cardService.assignCardToUser({
      userId: params.userId,
      cardId: card.id,
      walletId: params.walletId,
      organizationId: params.organizationId,
    });

    return {
      firstName: card.user?.firstName,
      lastName: card.user?.lastName,
      email: card.user?.emailAddress,
      phoneNo: card.user?.phoneNumber,
      cardPan: params.cardPan,
    };
  }

  async linkCardToOrganization (cardPan: string, customerId: string){
    const customer = await this.customerService.getCustomerById(
      customerId,
    );

    if(!customer){
      throw new AppInputException('Customer does not exist');
    }
    const card = await this.cardService.getUnassignedCardByPan(cardPan);

    const baseOrg = await this.revstackOrgService.baseOrganization(customer.organizationId)
    if(!baseOrg) throw new AppInputException('Base organization does not exist');

    if (card.organizationId){
      if(card.organizationId === baseOrg.id){
        throw new AppInputException('Card is already issued to this organization');
      } else {
        throw new AppInputException('Card is already issued to another organization');
      }
    }
    await this.cardService.linkCardToOrganization(card.id, baseOrg.id)

    return true;
  }
}
