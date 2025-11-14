/* eslint-disable @typescript-eslint/no-explicit-any */
import { Inject, Injectable, Logger } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { EmailService } from 'src/domain/notification/email/email.service';
import { UserService } from 'src/domain/user/user.service';
import { WalletTransactionRepository } from 'src/core/database/repositories/wallet-transaction.repo';
import { APP_REPOSITORIES } from 'src/core/constants';
import { Op } from 'sequelize';
import { SvixIntegrationEventBusService } from 'src/domain/notification/event/svix/svix-integration-event-bus.service';
import { APP_LABELS } from 'src/core/types/apps';
import { RevstackTransactionEvent } from 'src/core/events/revstack-app/RevstackTransaction.event';
import { RevstackAppOrganizationRepository } from 'src/core/database/repositories/revstack/revstack-app-organization.repo';

@Injectable()
export class RevstackNotificationService {
  private logger = new Logger(RevstackNotificationService.name);
  constructor(
    private readonly emailService: EmailService,
    private userService: UserService,
    @Inject(APP_REPOSITORIES.REVSTACK_APP_ORGANIZATION)
    private readonly revstackOrgRepo: RevstackAppOrganizationRepository,
    @Inject(APP_REPOSITORIES.WALLET_TRANSACTION)
    private readonly walletTransactionRepo: WalletTransactionRepository,
    private readonly svixIntegrationEventService: SvixIntegrationEventBusService,
  ) {}
  async onboardingNotification(params: {
    name: string;
    email: string;
    nubanAccountNumber: any;
    bank: string;
    merchant: string;
  }) {
    this.logger.log(`Sending email to <${params.email}>`);
    await this.emailService.sendTemplatedMail({
      to: params.email,
      subject: `Welcome to ID Banc - Your Naira Wallet Account Is Ready!`,
      templateName: 'revstack_onboarding_notification',
      templateParams: params,
    }).catch((err)=> this.logger.error(`Error Sending email to <${params.email}> with error: ${JSON.stringify(err)}`));
  }

  @OnEvent('revstack.wallet.transaction')
  async transactionNotification(params: {
    type: 'debit' | 'credit';
    txRef: string;
    organizationId: string;
    userId: string;
    walletId: string;
    amount: number;
    fromAccount: any;
    narration: string;
    balance: any;
    toAccountName?: any;
  }) {
    const user = await this.userService.findById(params.userId);
    const fullName = `${user?.firstName} ${user?.lastName}`;
    const balance = new Intl.NumberFormat().format(Number(params.balance));
    const amount = new Intl.NumberFormat().format(params.amount);
    const date = new Date();
    const formatter = new Intl.DateTimeFormat('en-US', {
      hour: '2-digit',
      minute: '2-digit',
    });
    const formattedTime = formatter.format(date);
    let sender: any = null;
    if (params.fromAccount && params.fromAccount.ownerId) {
      sender = await this.userService.findById(params.fromAccount.ownerId);
    }

    const revstackOrg = await this.revstackOrgRepo.findOne({
      where: {
        [Op.or]: [{ id: params.organizationId }, { organizationId: params.organizationId }],
      },
    });
    const sendWebhookNotification = async () => {
      if (revstackOrg && revstackOrg.webHookUrl) {
        const tx = await this.walletTransactionRepo.findOne({
          where: {
            [Op.or]: {
              externalRef: params.txRef,
              clientRef: params.txRef,
            },
          },
        });
        const payload: any = Object.assign(params, {
          appId: revstackOrg.organizationId,
          status: 'successful',
          sessionId: '',
          reference:
            tx?.clientRef ?? '',
        });
        if (tx) {
          payload.status = tx.status;
          payload.sessionId = tx.sessionId;
        }
        await this.svixIntegrationEventService.publishByApp({
          event: new RevstackTransactionEvent(payload),
          appId: APP_LABELS.REVSTACK_APP,
          organizationId: revstackOrg.organizationId,
        });
      }
    }

    if (params.type == 'credit') {
      this.logger.log(
        `Sending credit notification email to <${user?.emailAddress}>`,
      );
      setTimeout(async () => {
        if (user) {
          await this.emailService.sendTemplatedMail({
            to: user.emailAddress,
            subject: `💰 Credit Alert Notification`,
            templateName: 'revstack_credit',
            templateParams: {
              name: fullName,
              balance,
              amount,
              memo: params.narration,
              date: `${date.toDateString()}. ${formattedTime}`,
              senderText: sender
                ? `from ${sender.firstName} ${sender.lastName}`
                : '',
            },
          });
        }
      }, 1000);
    } else {
      this.logger.log(
        `Sending debit notification email to <${user?.emailAddress}>`,
      );
      setTimeout(async () => {
        if (user) {
          await this.emailService.sendTemplatedMail({
            to: user.emailAddress,
            subject: `💰 Debit Alert Notification`,
            templateName: 'revstack_debit',
            templateParams: {
              name: fullName,
              balance,
              amount,
              memo: params.narration,
              date: `${date.toDateString()}. ${formattedTime}`,
              receiver: params.toAccountName,
            },
          });
        }
      }, 1000);
    }

    sendWebhookNotification().then(() => {
      this.logger.log('Webhook notification sent successfully');
    }).catch((err) => {
      if (revstackOrg && revstackOrg.webHookUrl) {
        this.logger.error('Error sending webhook notification', err);
      }
    });
  }
}
