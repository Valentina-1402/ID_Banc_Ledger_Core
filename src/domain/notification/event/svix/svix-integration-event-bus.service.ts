import { Inject, Injectable } from '@nestjs/common';
import { IntegrationEventBus } from '../integration-event-bus';
import {
  APP_REPOSITORIES,
  PAYED_SVIX_APP_ENDPOINTS,
  PAYED_SVIX_APP_NAME,
  PAYED_SVIX_APP_UID,
  SVIX_APP_ENDPOINTS,
  SVIX_APP_NAME,
  SVIX_APP_UID,
  SVIX_INSTANCE_DI_TOKEN,
} from 'src/core/constants';
import { Svix } from 'svix';
import { IntegrationEvent } from '../integration-event.abstract';
import { EventLogRepository } from 'src/core/database/repositories/event-log.repo';
import { WebhookRepository } from 'src/core/database/repositories/webhook.repo';
import { AppInputException } from 'src/core/exceptions';
import { v4 as uuidv4 } from 'uuid';
import { OrganizationRepository } from 'src/core/database/repositories/organization.repo';
import * as crypto from 'crypto';
import { StringUtil } from 'src/core/utils/string-util';

@Injectable()
export class SvixIntegrationEventBusService extends IntegrationEventBus {
  private isBootstrapped = false;

  constructor(
    @Inject(SVIX_INSTANCE_DI_TOKEN) private readonly svix: Svix,
    @Inject(APP_REPOSITORIES.EVENT_LOGS)
    private readonly eventLogsRepository: EventLogRepository,
    @Inject(APP_REPOSITORIES.WEBHOOK)
    private readonly webhookRepository: WebhookRepository,
    @Inject(APP_REPOSITORIES.ORGANIZATION)
    private readonly organizationRepository: OrganizationRepository,
  ) {
    super();
  }

  async publish(event: IntegrationEvent, name = 'idbank'): Promise<void> {
    if (!this.isBootstrapped) {
      await this.bootstrap();
      this.isBootstrapped = true;
    }

    const logCreated = await this.eventLogsRepository.create({ data: event });
    const SVIX_APP_U_ID = name == 'idbank' ? SVIX_APP_UID : PAYED_SVIX_APP_UID;

    const eventEmitResponse = await this.svix.message.create(SVIX_APP_U_ID, {
      eventType: event._type,
      payload: event,
    });
    const data: any = logCreated.dataValues.data;
    data.messageOut = { ...eventEmitResponse };
    logCreated.data = data;
    await logCreated.save();
  }

  async publishByApp(params: {
    event: IntegrationEvent;
    appId: string;
    organizationId: string;
  }): Promise<void> {
    const webhookRecord = await this.webhookRepository.findOne({
      where: {
        organizationId: params.organizationId,
        appId: params.appId,
      },
    });

    if (!webhookRecord) {
      console.error('Organization does not have webhook setup');
      return;
    }

    const logCreated = await this.eventLogsRepository.create({
      data: params.event,
    });
    const SVIX_APP_U_ID = webhookRecord.svixUuid ?? '';

    const eventEmitResponse = await this.svix.message.create(SVIX_APP_U_ID, {
      eventType: params.event._type,
      payload: params.event,
    });
    const data: any = logCreated.dataValues.data;
    data.messageOut = { ...eventEmitResponse };
    logCreated.data = data;
    await logCreated.save();
  }

  async createWebhook(params: {
    appId: string;
    organizationId: string;
    webhookName: string;
    callbackUrl: string;
    secretKey?: string;
  }): Promise<{
    secretKey: string;
  }> {
    StringUtil.validateCallbackUrl(params.callbackUrl);

    // const organization = await this.organizationRepository.findByPk(
    //   params.organizationId,
    // );

    // if (!organization) {
    //   throw new AppInputException('Invalid organization Id');
    // }

    const svixAppUuid = uuidv4();
    const svixAppId = `schoolable_svix_${params.webhookName.replaceAll(
      ' ',
      '_',
    )}`;

    const record = await this.webhookRepository.create({
      webhookName: params.webhookName,
      appId: params.appId,
      organizationId: params.organizationId,
      callbackUrl: params.callbackUrl,
      svixUuid: svixAppUuid,
      svixAppId,
      secretKey: params.secretKey ?? '--SECRET--',
    });

    await this.svix.application.getOrCreate({
      name: svixAppId,
      uid: svixAppUuid,
    });

    await this.svix.endpoint.create(svixAppUuid, {
      description: `${params.webhookName}`,
      uid: record.id,
      url: params.callbackUrl,
      version: 1,
    });

    const secreResp = await this.svix.endpoint.getSecret(
      svixAppUuid,
      record.id,
    );

    return {
      secretKey: secreResp.key,
    };
  }

  async updateWebhookUrl(params: {
    appId: string;
    organizationId: string;
    callbackUrl: string;
    hash: string;
  }): Promise<void> {
    StringUtil.validateCallbackUrl(params.callbackUrl);

    const webhookRecord = await this.webhookRepository.findOne({
      where: {
        organizationId: params.organizationId,
        appId: params.appId,
      },
    });

    if (!webhookRecord) {
      throw new AppInputException('Organization does not have webhook setup');
    }

    // if (
    //   !this.isValideHash({
    //     hash: params.hash,
    //     secret: webhookRecord.secretKey ?? '--SECRET--',
    //     payloadStr: `${params.organizationId}${params.callbackUrl}`,
    //   })
    // ) {
    //   throw new AppInputException('Invalid hash');
    // }

    webhookRecord.callbackUrl = params.callbackUrl;

    await this.svix.endpoint.update(
      webhookRecord.svixUuid ?? '',
      webhookRecord.id,
      {
        url: params.callbackUrl,
      },
    );

    await webhookRecord.save();
  }

  async rotateSvixSecret(params: {
    appId: string;
    organizationId: string;
  }): Promise<{
    secretKey: string;
  }> {
    const webhookRecord = await this.webhookRepository.findOne({
      where: {
        organizationId: params.organizationId,
        appId: params.appId,
      },
    });

    if (!webhookRecord) {
      throw new AppInputException('Organization does not have webhook setup');
    }

    await this.svix.endpoint.rotateSecret(
      webhookRecord.svixUuid ?? '',
      webhookRecord.id,
      {},
    );

    const resp = await this.svix.endpoint.getSecret(
      webhookRecord.svixUuid ?? '',
      webhookRecord.id,
    );

    return {
      secretKey: resp.key,
    };
  }

  private async bootstrap(): Promise<void> {
    await this.bootstrapIDBank();
    await this.bootstrapPayed();
  }

  private async bootstrapIDBank(): Promise<void> {
    await this.svix.application.getOrCreate({
      name: SVIX_APP_NAME,
      uid: SVIX_APP_UID,
    });

    const endpoints = (
      await this.svix.endpoint.list(SVIX_APP_UID, {
        limit: 250,
      })
    ).data.map((x) => x.uid);

    for (const endpointData of SVIX_APP_ENDPOINTS) {
      if (!endpoints.includes(endpointData.uid)) {
        await this.svix.endpoint.create(SVIX_APP_UID, endpointData);
      }
    }
  }

  private async bootstrapPayed(): Promise<void> {
    await this.svix.application.getOrCreate({
      name: PAYED_SVIX_APP_NAME,
      uid: PAYED_SVIX_APP_UID,
    });

    const endpoints = (
      await this.svix.endpoint.list(PAYED_SVIX_APP_UID, {
        limit: 250,
      })
    ).data.map((x) => x.uid);

    for (const endpointData of PAYED_SVIX_APP_ENDPOINTS) {
      if (!endpoints.includes(endpointData.uid)) {
        await this.svix.endpoint.create(PAYED_SVIX_APP_UID, endpointData);
      }
    }
  }

  private isValideHash(params: {
    hash: string;
    payloadStr: string;
    secret: string;
  }): boolean {
    const secret = params.secret;
    const hash = crypto
      .createHmac('sha256', secret)
      .update(params.payloadStr)
      .digest('hex');

    return params.hash === hash;
  }
}
