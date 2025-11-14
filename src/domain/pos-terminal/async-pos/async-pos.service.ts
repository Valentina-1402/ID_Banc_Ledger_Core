import { Inject, Injectable } from "@nestjs/common";
// const crypto = require('crypto');
import * as crypto from 'crypto';
import { APP_REPOSITORIES } from "src/core/constants";
import { QueuedPosTransactionRepository } from "src/core/database/repositories/queued-post-transaction.repo";
import { AppInputException } from "src/core/exceptions";
import { POS_PAYMENT_CHANNEL, POS_TRANSACTION_STATUS, QUEUED_POS_TRANSACTION_STATUS, QUEUED_POS_TRANSACTION_TYPE } from "src/core/types/enums/pos.enums";
import { WalletService } from "src/domain/wallet/wallet.service";
import QRCode from 'qrcode';
import { CacheService } from "src/core/services/cache.service";
import { ResolvedCardlessWithdrawalPayload, ResolvedChargeNFCPayload, ResolvedIposChargeNFCPayload, ResolvedPayedChargeNFCPayload } from "./types.pos";
// import { PayedChargeNfcCardResponseDto } from "src/apps/payed-pos/dto";
import { PaymentMethod } from "src/core/types/enums";
import { PayedCardDebitedEvent } from "src/core/events/payed-pos/PayedCardDebitedEvent.event";
import { WalletTransactionService } from "src/domain/wallet/wallet-transaction/wallet-transaction.service";
import { SvixIntegrationEventBusService } from "src/domain/notification/event/svix/svix-integration-event-bus.service";
import { IposPosTransactionEvent } from "src/core/events/payed-pos/IposPosTransactionEvent.event";
import { PosTransactionRepository } from "src/core/database/repositories/pos-transactions.repo";
import { PosCallbackRepository } from "src/core/database/repositories/pos-callback.repo";
import { WalletRepository } from "src/core/database/repositories/wallet.repo";
import { UserService } from "src/domain/user/user.service";
import QueuedPosTransactionModel from "src/core/database/models/queued-pos-transaction.model";


@Injectable()
export class AsyncPosService {
    constructor(
        @Inject(APP_REPOSITORIES.QUEUED_POS_TRANSACTION)
        private readonly qPosTransactionRepo: QueuedPosTransactionRepository,
        @Inject(APP_REPOSITORIES.POS_TRANSACTION)
        private readonly posTransactionRepo: PosTransactionRepository,
        @Inject(APP_REPOSITORIES.POS_CALLBACK)
        private readonly posCallbackRepo: PosCallbackRepository,
        @Inject(APP_REPOSITORIES.WALLET)
        private readonly walletRepo: WalletRepository,
        private readonly walletService: WalletService,
        private readonly redisService: CacheService,
        private readonly userService: UserService,
        private readonly walletTxService: WalletTransactionService,
        private readonly svixEventBusServcie: SvixIntegrationEventBusService,
    ) {}

    async createQueuedTransaction(params: {
        organizationId?: string;
        organizationName?: string;
        terminalId?: string;
        cardPan?: string;
        accountNumber?: string;
        amount: number;
        sessionId?: string;
        memo?: string;
        transactionType: QUEUED_POS_TRANSACTION_TYPE;
        appId?: string;
        transactionPayload: any;
    }): Promise<{
        id: string;
        shortId: string;
    }> {
        const shortId = await this.generateSecureRandomCode();
        const jobTag = this.generateRandomJobTag()

        const tx = await this.qPosTransactionRepo.create({
            ...params,
            shortId,
            status: QUEUED_POS_TRANSACTION_STATUS.PENDING,
            jobTag,
            txMetaData: {
                payload: params.transactionPayload
            }
        });

        return {
            id: tx.id,
            shortId,
        }
    }

    async corePosHandleNfcCardTransaction(params: {
        checkedPayloadItems: ResolvedChargeNFCPayload,
        queueId: string;
        qshortId: string;
        posTx: QueuedPosTransactionModel;
      }): Promise<{
        posTxId: string;
        walletTxRef: string;
        qrCodeUrl: string;
      }> {
        const callback = await this.posCallbackRepo.create({
          paymentProcessorName: params.checkedPayloadItems.paymentProcessorName,
          payload: params.checkedPayloadItems.clientPayload,
        });
    
        const tx = await this.posTransactionRepo.create({
          callbackId: callback.id,
          posTerminalId: params.checkedPayloadItems.terminalId,
          settlementGroupId: params.checkedPayloadItems.currentSettlementGroupId,
          amount: params.checkedPayloadItems.amount,
          status: POS_TRANSACTION_STATUS.PENDING,
          walletId: params.checkedPayloadItems.terminalWalletId,
          cardPan: params.checkedPayloadItems.cardPan,
          posProfileId: params.checkedPayloadItems.profileId,
          transactionVerified: params.checkedPayloadItems.transactionVerified,
          metaData: params.checkedPayloadItems.metaData,
        });
        const resp = await this.walletService.walletToWalletTransfer({
          toAccountNumber: params.checkedPayloadItems.terminalAccountNumber, // wallet.accountNumber,
          fromAccountNumber: params.checkedPayloadItems.outflowAccountNumber, // outflowWallet.accountNumber,
          amount: params.checkedPayloadItems.amount,
          memo: `NFC card transaction from -- ${params.checkedPayloadItems.cardPan}`,
          ownerId: params.checkedPayloadItems.outflowWalletOwnerId, // outflowWallet.ownerId,
          organizationId: params.checkedPayloadItems.organizationId,
          clientRef: tx.id,
          lienReference: params.queueId
        });
    
        if (!resp.successful) {
          tx.status = POS_TRANSACTION_STATUS.FAILED;
          await tx.save();
          params.posTx.status = QUEUED_POS_TRANSACTION_STATUS.FAILED;
          await params.posTx.save()
          throw new AppInputException('Transaction failed');
        }
    
        const servChargeResp = await this.walletService.serviceChargeTransfer({
          fromAccountNumber: params.checkedPayloadItems.serviceCharge.shouldChargeOrganization
            ? params.checkedPayloadItems.terminalAccountNumber
            : params.checkedPayloadItems.outflowAccountNumber,
          txAmount: params.checkedPayloadItems.amount,
          memo: `Service charge NFC transaction: ${params.checkedPayloadItems.cardPan}`,
          serviceChargeName: params.checkedPayloadItems.serviceCharge.serviceChargeName,
          clientRef: resp.txId,
          lienReference: params.qshortId,
        });
    
        if(servChargeResp.successful) {
          tx.status = POS_TRANSACTION_STATUS.SUCCESSFUL;
        } else {
          tx.status = POS_TRANSACTION_STATUS.FAILED;
          await tx.save();
          params.posTx.status = QUEUED_POS_TRANSACTION_STATUS.FAILED;
          await params.posTx.save()

          throw new AppInputException('Transaction failed: unable to debit service charge');
        }
    
        // const qrCodeUrl = await QRCode.toDataURL(
        //   `${params.checkedPayloadItems.terminalId},${tx.id},${resp.txRef}`,
        // );
    
        const qrCodeUrl = await QRCode.toDataURL(
          `${params.checkedPayloadItems.terminalId},${params.queueId},${params.qshortId}`,
        );
    
        tx.qrCode = qrCodeUrl;
        tx.walletTxRef = resp.txRef;
    
        await tx.save();
    
        if (params.checkedPayloadItems.discount) {
          // fetch cashback wallet here
          const cashbackWalletUser = await this.userService.findByEmail(
            'idbank-cashback@idbank.com',
          );
    
          if (!cashbackWalletUser) {
            throw new AppInputException('No cashback wallet found');
          }
    
          const cashbackWallet = await this.walletRepo.findOne({
            where: {
              ownerId: cashbackWalletUser.id,
            },
          });
    
          if (!cashbackWallet) {
            throw new AppInputException('No cashback wallet');
          }
    
          try {
            await this.walletService.walletToWalletTransfer({
              toAccountNumber: cashbackWallet.accountNumber,
              fromAccountNumber: params.checkedPayloadItems.terminalAccountNumber, // wallet.accountNumber,
              amount: params.checkedPayloadItems.discount.discountValue,
              memo:
                params.checkedPayloadItems.discount.memo ??
                `Cashback of N${params.checkedPayloadItems.discount.discountValue} from ${params.checkedPayloadItems.cardPan}`,
              ownerId: cashbackWallet.ownerId,
              organizationId: params.checkedPayloadItems.organizationId,
            });
    
            await this.walletService.walletToWalletTransfer({
              toAccountNumber: params.checkedPayloadItems.outflowAccountNumber, // outflowWallet.accountNumber,
              fromAccountNumber: cashbackWallet.accountNumber,
              amount: params.checkedPayloadItems.discount.discountValue,
              memo:
                params.checkedPayloadItems.discount.memo ??
                `Cashback of N${params.checkedPayloadItems.discount.discountValue} to ${params.checkedPayloadItems.cardPan}`,
              ownerId: params.checkedPayloadItems.outflowWalletOwnerId, // outflowWallet.ownerId,
              organizationId: params.checkedPayloadItems.organizationId,
            });
          } catch (e) {
            console.log(e);
          }
        }

        const response = {
            posTxId: tx.id,
            walletTxRef: resp.txRef,
            qrCodeUrl,
        };

        params.posTx.responsePayload = response;
        params.posTx.status = QUEUED_POS_TRANSACTION_STATUS.SUCCESSFUL;
        params.posTx.changed('responsePayload', true);
        await params.posTx.save()

    
        return response;
    }
    
    async corePosHandleCardlessWithdrawal(params: {
        checkedPayloadItems: ResolvedCardlessWithdrawalPayload,
        queueId: string;
        qshortId: string
        posTx: QueuedPosTransactionModel
    }): Promise<{
        posTxId: string;
        walletTxRef: string;
        qrCodeUrl: string;
    }> {
        const callback = await this.posCallbackRepo.create({
          paymentProcessorName: 'Internal_Processor',
          payload: {
            ...params,
          },
        });
    
        const tx = await this.posTransactionRepo.create({
          callbackId: callback.id,
          posTerminalId: params.checkedPayloadItems.terminalId,
          settlementGroupId: params.checkedPayloadItems.currentSettlementGroupId,
          amount: params.checkedPayloadItems.amount,
          status: POS_TRANSACTION_STATUS.PENDING,
          walletId: params.checkedPayloadItems.terminalAccountNumber,// wallet.walletId,
          // cardPan: params.cardPan,
          posProfileId: params.checkedPayloadItems.profileId, // profile.id,
          transactionVerified: params.checkedPayloadItems.transactionVerified,
        });
        const qrCodeUrl = await QRCode.toDataURL(`${params.checkedPayloadItems.terminalId},${tx.id}`);
        const resp = await this.walletService.walletToWalletTransfer({
          toAccountNumber: params.checkedPayloadItems.terminalAccountNumber, // wallet.accountNumber,
          fromAccountNumber: params.checkedPayloadItems.outflowAccountNumber, // outflowWallet.accountNumber,
          amount: params.checkedPayloadItems.amount, // params.amount,
          memo: `Cardless Withdrawal Inflow from: ${params.checkedPayloadItems.outflowAccountNumber}`,
          ownerId: params.checkedPayloadItems.outflowWalletOwnerId, // outflowWallet.ownerId,
          organizationId: params.checkedPayloadItems.organizationId,
          clientRef: tx.id,
          lienReference: params.queueId,
        });
        const servChargeResp = await this.walletService.serviceChargeTransfer({
          fromAccountNumber: params.checkedPayloadItems.outflowAccountNumber, // outflowWallet.accountNumber,
          txAmount: params.checkedPayloadItems.amount, // params.amount,
          memo: `Service charge NFC Cardless transaction`,
          serviceChargeName: 'little_app_nfc_charge',
          clientRef: resp.txId,
          lienReference: params.qshortId,
        });
    
        if (resp.successful && servChargeResp.successful) {
          tx.status = POS_TRANSACTION_STATUS.SUCCESSFUL;
        } else {
          tx.status = POS_TRANSACTION_STATUS.FAILED;
          await tx.save();
          params.posTx.status = QUEUED_POS_TRANSACTION_STATUS.FAILED;
          await params.posTx.save()
          throw new AppInputException('Transaction failed');
        }
    
        tx.qrCode = qrCodeUrl;
        tx.walletTxRef = resp.txRef;
    
        await tx.save();

        const response = {
            posTxId: tx.id,
            walletTxRef: resp.txRef,
            qrCodeUrl,
        };

        params.posTx.responsePayload = response;
        params.posTx.changed('responsePayload', true);
        params.posTx.status = QUEUED_POS_TRANSACTION_STATUS.SUCCESSFUL;
        await params.posTx.save()
    
        return {
          posTxId: tx.id,
          walletTxRef: resp.txRef,
          qrCodeUrl,
        };
    }

    async payedPosChargeNfcCard(params: {
        checkedPayloadItems: ResolvedPayedChargeNFCPayload,
        queueId: string;
        qshortId: string;
        posTx: QueuedPosTransactionModel,
    }): Promise<any> {
        try {
          const wallet = await this.walletService.getUserAccountByWalletId(
            params.checkedPayloadItems.settlementAccountWalletId,
          );
      
          const resp = await this.walletService.walletToWalletTransfer({
            toAccountNumber: wallet.accountNumber,
            fromAccountNumber: params.checkedPayloadItems.outflowAccountNumber, // outflowWallet.accountNumber,
            amount: params.checkedPayloadItems.amount,
            memo: params.checkedPayloadItems.memo,
            ownerId: params.checkedPayloadItems.outflowWalletOwnerId, // outflowWallet.ownerId,
            organizationId: params.checkedPayloadItems.organizationId, // outflowWallet.organizationId,
            paymentMethod: PaymentMethod.CARD,
            lienReference: params.queueId,
          });
      
          const tx = await this.walletTxService.getRawWalletTransactionById(
            resp.txId,
          );
      
          if (!tx) {
            throw new AppInputException('Unable to process card transaction');
          }
      
          tx.txMetaData = params.checkedPayloadItems.clientPayload;
          tx.changed('txMetaData', true);
          await tx.save();
      
          const qrCodeUrl = await QRCode.toDataURL(
            `${params.checkedPayloadItems.terminalId},${params.queueId},${params.qshortId}`,
          );
      
          let discountValue = 0;
      
          if (params.checkedPayloadItems.discountInPercent && params.checkedPayloadItems.discountInPercent > 0) {
            discountValue = Math.fround(
              params.checkedPayloadItems.discountInPercent * params.checkedPayloadItems.amount * 0.01,
            );
      
            const cashbackWalletUser = await this.userService.findByEmail(
              'idbank-cashback@idbank.com',
            );
      
            if (!cashbackWalletUser) {
              throw new AppInputException('No cashback wallet found');
            }
      
            const cashbackWallet = await this.walletRepo.findOne({
              where: {
                ownerId: cashbackWalletUser.id,
              },
            });
      
            if (!cashbackWallet) {
              throw new AppInputException('No cashback wallet');
            }
      
            try {
              await this.walletService.walletToWalletTransfer({
                toAccountNumber: cashbackWallet.accountNumber,
                fromAccountNumber: wallet.accountNumber,
                amount: discountValue,
                memo: `Cashback of N${discountValue} from ${params.checkedPayloadItems.cardPan}`,
                ownerId: cashbackWallet.ownerId,
                organizationId: params.checkedPayloadItems.organizationId,
              });
      
              await this.walletService.walletToWalletTransfer({
                toAccountNumber: params.checkedPayloadItems.outflowAccountNumber, // outflowWallet.accountNumber,
                fromAccountNumber: cashbackWallet.accountNumber,
                amount: discountValue,
                memo: `Cashback of N${discountValue} to ${params.checkedPayloadItems.cardPan}`,
                ownerId: params.checkedPayloadItems.outflowWalletOwnerId, // outflowWallet.ownerId,
                organizationId: params.checkedPayloadItems.outflowOrganizationId, // outflowWallet.organizationId,
              });
            } catch (e) {
              console.log(e);
            }
          }
      
          // TODO: send event here
          await this.sendPayedPosWebhook({
            payload: new PayedCardDebitedEvent({
              transactionReference: tx.shortTxRef ?? '',
              cardReference: params.checkedPayloadItems.cardId, // userCard.id,
              amount: params.checkedPayloadItems.amount - discountValue,
              discountAmount: discountValue,
              currency: 'NGN',
              serviceFee: params.checkedPayloadItems.chargeAmount,
              status: resp.successful ? 'success' : 'failed',
              statusCode: resp.successful ? '00' : '401',
              transactionType: 'nfccard',
              terminalId: params.checkedPayloadItems.terminalId,
              serialNumber: params.checkedPayloadItems.terminalSerialNumber, // eposTerminalSerialNumber,
              statusDescription: resp.successful ? 'success' : 'failed',
              transactionDate: new Date().getTime().toString(),
              channel: params.checkedPayloadItems.channel,
              organizationName: params.checkedPayloadItems.organizationName, // organization.name,
              accountNumber: params.checkedPayloadItems.outflowWalletNubanAccount,
              accountName: params.checkedPayloadItems.outflowWalletAccountName,
              metaData: params.checkedPayloadItems.metaData,
            }),
          });

          const response = {
            isTransactionPinSet: true,
            transactionInfo: {
              transactionRef: resp.txRef,
              qrCode: qrCodeUrl,
              cardPan: params.checkedPayloadItems.cardPan,
              amount: params.checkedPayloadItems.amount,
              accountNumber: params.checkedPayloadItems.outflowAccountNumber, // outflowWallet.accountNumber,
              customerName: params.checkedPayloadItems.customerName,
              organizationName: params.checkedPayloadItems.organizationName, // organization.name,
              discountAmount: discountValue,
              date: new Date().toString(),
              channel: params.checkedPayloadItems.channel, // params.channel,
            },
          };

          params.posTx.responsePayload = response;
          params.posTx.changed('responsePayload', true);
          params.posTx.status = QUEUED_POS_TRANSACTION_STATUS.SUCCESSFUL;
          await params.posTx.save()
      
          return response;
    
        } catch(e) {
          console.log(e);
          params.posTx.status = QUEUED_POS_TRANSACTION_STATUS.FAILED;
          await params.posTx.save()   
          throw e;
        }
    }


    async iposChargeNfcCard(params: {
        checkedPayloadItems: ResolvedIposChargeNFCPayload,
        queueId: string;
        qshortId: string;
        posTx: QueuedPosTransactionModel,
    }): Promise<any> {
        const callback = await this.posCallbackRepo.create({
          paymentProcessorName: 'payed_pos',
          payload: params,
        });
        const posTx = await this.posTransactionRepo.create({
          callbackId: callback.id,
          posTerminalId: params.checkedPayloadItems.terminalId,
          settlementGroupId: params.checkedPayloadItems.currentSettlementGroupId,
          amount: params.checkedPayloadItems.amount,
          status: POS_TRANSACTION_STATUS.PENDING,
          walletId: params.checkedPayloadItems.terminalWalletId,
          cardPan: params.checkedPayloadItems.cardPan,
          posProfileId: params.checkedPayloadItems.posProfileId, // iposTerminal.id,
          transactionVerified: true,
          metaData: params,
        });
    
        const resp = await this.walletService.walletToWalletTransfer({
          toAccountNumber: params.checkedPayloadItems.terminalAccountNumber, // wallet.accountNumber,
          fromAccountNumber: params.checkedPayloadItems.outflowAccountNumber, // outflowWallet.accountNumber,
          amount: params.checkedPayloadItems.amount,
          memo: `Payed POS card transaction from -- ${params.checkedPayloadItems.cardPan}`,
          ownerId: params.checkedPayloadItems.outflowWalletOwnerId, // outflowWallet.ownerId,
          organizationId: params.checkedPayloadItems.organizationId, // outflowWallet.organizationId,
          paymentMethod:
            params.checkedPayloadItems.channel && params.checkedPayloadItems.channel === POS_PAYMENT_CHANNEL.DEBIT_CARD
              ? PaymentMethod.DEBIT_CARD
              : PaymentMethod.NFC_CARD,
          clientRef: `${posTx.id}_pos_${params.checkedPayloadItems.terminalId}`,
        });
    
        const charge = await this.walletService.walletToWalletTransfer({
          toAccountNumber: params.checkedPayloadItems.serviceChargeRevenueWalletAccountNumber, //serviceChargeRevenueWallet.accountNumber,
          fromAccountNumber: params.checkedPayloadItems.serviceChargeDebitAccountNumber,
          amount: params.checkedPayloadItems.chargeAmount,
          memo: `Service charge ${params.checkedPayloadItems.channel} transaction: ${params.checkedPayloadItems.cardPan}`,
          clientRef: resp.txRef,
        });
    
        const tx = await this.walletTxService.getRawWalletTransactionById(
          resp.txId,
        );
    
        if (!tx) {
          throw new AppInputException('Unable to process card transaction');
        }
    
        if (resp.successful && charge.successful) {
          posTx.status = POS_TRANSACTION_STATUS.SUCCESSFUL;
        } else {
          posTx.status = POS_TRANSACTION_STATUS.FAILED;
          await posTx.save();
          params.posTx.status = QUEUED_POS_TRANSACTION_STATUS.FAILED;
          await params.posTx.save()
          throw new AppInputException('Transaction failed');
        }
    
        const qrCodeUrl = await QRCode.toDataURL(
            `${params.checkedPayloadItems.terminalId},${params.queueId},${params.qshortId}`,
        );
    
        let discountValue = 0;
    
        if (params.checkedPayloadItems.discountInPercent && params.checkedPayloadItems.discountInPercent > 0) {
          discountValue = Math.fround(
            params.checkedPayloadItems.discountInPercent * params.checkedPayloadItems.amount * 0.01,
          );
    
          const cashbackWalletUser = await this.userService.findByEmail(
            'idbank-cashback@idbank.com',
          );
    
          if (!cashbackWalletUser) {
            throw new AppInputException('No cashback wallet found');
          }
    
          const cashbackWallet = await this.walletRepo.findOne({
            where: {
              ownerId: cashbackWalletUser.id,
            },
          });
    
          if (!cashbackWallet) {
            throw new AppInputException('No cashback wallet');
          }
    
          try {
            await this.walletService.walletToWalletTransfer({
              toAccountNumber: cashbackWallet.accountNumber,
              fromAccountNumber: params.checkedPayloadItems.terminalAccountNumber, // wallet.accountNumber,
              amount: discountValue,
              memo: `Cashback of N${discountValue} from ${params.checkedPayloadItems.cardPan}`,
              ownerId: cashbackWallet.ownerId,
              organizationId: params.checkedPayloadItems.organizationId,
            });
    
            await this.walletService.walletToWalletTransfer({
              toAccountNumber: params.checkedPayloadItems.outflowAccountNumber, // outflowWallet.accountNumber,
              fromAccountNumber: cashbackWallet.accountNumber,
              amount: discountValue,
              memo: `Cashback of N${discountValue} to ${params.checkedPayloadItems.cardPan}`,
              ownerId: params.checkedPayloadItems.outflowWalletOwnerId, // outflowWallet.ownerId,
              organizationId: params.checkedPayloadItems.organizationId, // outflowWallet.organizationId,
            });
          } catch (e) {
            console.log(e);
          }
        }
    
        tx.txMetaData = params.checkedPayloadItems.metaData;
        tx.changed('txMetaData', true);
        await tx.save();
    
        await this.sendIposWebhook({
          payload: new IposPosTransactionEvent({
            transactionReference: tx.shortTxRef ?? '',
            cardReference: params.checkedPayloadItems.cardReference,
            amount: params.checkedPayloadItems.amount - discountValue,
            discountAmount: discountValue,
            currency: 'NGN',
            serviceFee: params.checkedPayloadItems.chargeAmount,
            status: resp.successful ? 'success' : 'failed',
            statusCode: resp.successful ? '00' : '401',
            transactionType: 'nfccard',
            terminalId: params.checkedPayloadItems.terminalId,
            serialNumber: params.checkedPayloadItems.terminalSerialNumber,
            statusDescription: resp.successful ? 'success' : 'failed',
            transactionDate: new Date().getTime().toString(),
            channel: params.checkedPayloadItems.channel,
            organizationName: params.checkedPayloadItems.organizationName,// organization.name,
            accountNumber: params.checkedPayloadItems.outflowWalletNubanAccount,
            accountName: params.checkedPayloadItems.outflowWalletAccountName,
          }),
        });

        const response = {
            isTransactionPinSet: true,
            transactionInfo: {
              transactionRef: resp.txRef,
              qrCode: qrCodeUrl,
              cardPan: params.checkedPayloadItems.cardPan,
              amount: params.checkedPayloadItems.amount,
              accountNumber: params.checkedPayloadItems.outflowAccountNumber, // outflowWallet.accountNumber,
              customerName: params.checkedPayloadItems.customerName,
              organizationName: params.checkedPayloadItems.organizationName, // organization.name,
              discountAmount: discountValue,
              date: new Date().toString(),
              channel: params.checkedPayloadItems.channel,
            },
          };

          params.posTx.responsePayload = response;
          params.posTx.changed('responsePayload', true);
          params.posTx.status = QUEUED_POS_TRANSACTION_STATUS.SUCCESSFUL;
          await params.posTx.save()
    
        return response;
    }

    async handlePosJob(params: {
        jobTag: string;
        pageSize: number;
        // pageNumber: number;
    }): Promise<void> {
        const posTransactions = await this.qPosTransactionRepo.findAll({
            where: {
                jobTag: params.jobTag,
                status: QUEUED_POS_TRANSACTION_STATUS.PENDING,
            },
            limit: params.pageSize,
        });

        for(const posTx of posTransactions) {
            if(!posTx.txMetaData.payload) continue;

            switch(posTx.transactionType) {
                case QUEUED_POS_TRANSACTION_TYPE.LITTLE_APP_NFC_CHARGE:
                case QUEUED_POS_TRANSACTION_TYPE.REVSTACK_APP_NFC_CHARGE:
                    const littleNfcPayload = <ResolvedChargeNFCPayload>posTx.txMetaData.payload
                    const littlePosResp = await this.corePosHandleNfcCardTransaction({
                        checkedPayloadItems: littleNfcPayload,
                        qshortId: posTx.shortId,
                        queueId: posTx.id,
                        posTx,
                    });
                    console.log('PROCESSED LITTLE / REVSTACK TRANSACTION:', littlePosResp)
                    break;
                
                
                case QUEUED_POS_TRANSACTION_TYPE.CORE_POS_CARDLESS_WITHDRAWAL:
                    const littleCardlessPayload = <ResolvedCardlessWithdrawalPayload>posTx.txMetaData.payload
                    const littlePosCardlessResp = await this.corePosHandleCardlessWithdrawal({
                        checkedPayloadItems: littleCardlessPayload,
                        qshortId: posTx.shortId,
                        queueId: posTx.id,
                        posTx
                    });
                    console.log('PROCESSED CORE CARDLESS WITHDRAWAL:', littlePosCardlessResp)
                    break;
                
                case QUEUED_POS_TRANSACTION_TYPE.PAYED_POS_NFC_CHARGE:
                case QUEUED_POS_TRANSACTION_TYPE.PAYED_POS_CHARGE_NUBAN:
                    const payedPosNfcPayload = <ResolvedPayedChargeNFCPayload>posTx.txMetaData.payload
                    const payedPosResp = await this.payedPosChargeNfcCard({
                        checkedPayloadItems: payedPosNfcPayload,
                        qshortId: posTx.shortId,
                        queueId: posTx.id,
                        posTx,
                    });
                    console.log('PROCESSED PAYED POS TRANSACTION:', payedPosResp)
                    break;

                case QUEUED_POS_TRANSACTION_TYPE.IPOS_NFC_CHARGE:
                    const iposNfcPayload = <ResolvedIposChargeNFCPayload>posTx.txMetaData.payload
                    const iposResp = await this.iposChargeNfcCard({
                        checkedPayloadItems: iposNfcPayload,
                        qshortId: posTx.shortId,
                        queueId: posTx.id,
                        posTx
                    });
                    console.log('PROCESSED IPOS TRANSACTION:', iposResp)
                    break;
            }
        }
    }


    private async generateSecureRandomCode(n = 6): Promise<string> {
        const characters = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';
        let result = '';
        const charactersLength = characters.length;

        for (let i = 0; i < n; i++) {
            const randomIndex = crypto.randomInt(0, charactersLength);
            result += characters.charAt(randomIndex);
        }

        // Example usage:
        console.log(result); // Output might be "K3M8P"

        const exist = await this.qPosTransactionRepo.findOne({
            where: {
                shortId: result
            }
        });

        if(exist) {
            return this.generateSecureRandomCode(n)
        }

        return result;
    }

    private generateRandomJobTag(n = 3): string {
        const randomIndex = crypto.randomInt(1, n + 1)

        return `JOB_${randomIndex}`;
    }

    private async sendPayedPosWebhook(params: {
        payload: PayedCardDebitedEvent;
      }): Promise<void> {
        const strPayload = JSON.stringify(params.payload);
        const secret = process.env.PAYED_WEBHOOK_SECRET ?? '-----';
        const hash = crypto
          .createHmac('sha256', secret)
          .update(strPayload)
          .digest('hex');
    
        const evt = new PayedCardDebitedEvent({
          ...params.payload,
          hash,
        });
        await this.svixEventBusServcie.publish(evt, 'payed');
      }

    async sendIposWebhook(params: {
        payload: IposPosTransactionEvent;
    }): Promise<void> {
        const strPayload = JSON.stringify(params.payload);
        const secret = process.env.PAYED_WEBHOOK_SECRET ?? '-----';
        const hash = crypto
          .createHmac('sha256', secret)
          .update(strPayload)
          .digest('hex');
    
        const evt = new IposPosTransactionEvent({
          ...params.payload,
          hash,
        });
        // await this.svixEventBusServcie.publish(evt, 'payed');
        await this.svixEventBusServcie.publishByApp({
          appId: 'ipos_app',
          organizationId: '35978af3-e6d0-4d37-9a69-8048a1f9bec5',
          event: evt,
        });
    }

}