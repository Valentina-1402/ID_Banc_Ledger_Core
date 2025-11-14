import { Inject, Injectable } from '@nestjs/common';
import ApiKeyModel from '../../core/database/models/api-key.model';
import { AppInputException } from '../../core/exceptions';
import { APP_REPOSITORIES } from '../../core/constants';
import {
  ApiKeyResponse,
  ApiKeysResponse,
} from '../../core/http/responses/models/api-key.response';
import { API_KEY_TYPE } from '../../core/types/enums';
import { customAlphabet } from 'nanoid';
import { ApiContext } from '../../core/types/models/auth.representation';
import { IApiKeyService } from './api-key.interface';
import { getApiKeyInfo } from '../../core/utils/api-key';

@Injectable()
export class ApiKeyService implements IApiKeyService {
  constructor(
    @Inject(APP_REPOSITORIES.API_KEY)
    private readonly apiKeyModel: typeof ApiKeyModel,
  ) {}

  async generateApiKey(params: {
    organizationId: string;
  }): Promise<ApiKeysResponse> {
    try {
      const record = await this.apiKeyModel.findOne({
        where: {
          ownerId: params.organizationId,
        },
      });

      if (record) {
        throw new AppInputException(
          'API key already exists for the organization!',
        );
      }
      const testKeys = await this.generateKeys(API_KEY_TYPE.TEST);
      const liveKeys = await this.generateKeys(API_KEY_TYPE.LIVE);

      await this.apiKeyModel.create({
        ownerId: params.organizationId,
        testSecretKey: testKeys.privateKey,
        testPublicKey: testKeys.publicKey,
        liveSecretKey: liveKeys.privateKey,
        livePublicKey: liveKeys.publicKey,
      });

      return {
        testKeys,
        liveKeys,
      };
    } catch (error) {
      console.log(error.message);
      throw new Error(error.message);
    }
  }

  async reGenerateApiKey(params: {
    organizationId: string;
    type: API_KEY_TYPE;
  }): Promise<ApiKeyResponse> {
    if (
      params.type !== API_KEY_TYPE.LIVE &&
      params.type !== API_KEY_TYPE.TEST
    ) {
      throw new AppInputException('Invalid API Key type!');
    }
    const record = await this.apiKeyModel.findOne({
      where: {
        ownerId: params.organizationId,
      },
    });

    if (!record) {
      throw new AppInputException(
        'API key record does not exist for the organization!',
      );
    }

    let keys: ApiKeyResponse;

    if (params.type === API_KEY_TYPE.LIVE) {
      keys = await this.generateKeys(API_KEY_TYPE.LIVE);
      record.livePublicKey = keys.publicKey;
      record.liveSecretKey = keys.privateKey;
    } else {
      keys = await this.generateKeys(API_KEY_TYPE.TEST);
      record.testPublicKey = keys.publicKey;
      record.testSecretKey = keys.privateKey;
    }

    await record.save();

    return keys;
  }

  async getApiKeys(params: {
    organizationId: string;
  }): Promise<ApiKeysResponse> {
    const record = await this.apiKeyModel.findOne({
      where: {
        ownerId: params.organizationId,
      },
    });

    if (!record) {
      throw new AppInputException('No API key available!!!');
    }

    return {
      liveKeys: {
        publicKey: record.dataValues.livePublicKey,
        privateKey: record.dataValues.liveSecretKey,
      },
      testKeys: {
        publicKey: record.dataValues.testPublicKey,
        privateKey: record.dataValues.testSecretKey,
      },
    };
  }

  async getApiKeyInfo(apiKey: string): Promise<ApiContext | undefined> {
    return getApiKeyInfo(apiKey);
  }

  private async generateKeys(type: API_KEY_TYPE): Promise<{
    publicKey: string;
    privateKey: string;
  }> {
    return new Promise(async (resolve) => {
      const customNanoid = customAlphabet(
        '1234567890ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz',
      );
      const pKey = customNanoid();
      const sKey = customNanoid();

      let publicFix = 'pk_test_';
      let privateFix = 'sk_test_';

      if (type === API_KEY_TYPE.LIVE) {
        publicFix = 'pk_live_';
        privateFix = 'sk_live_';
      }

      resolve({
        publicKey: `${publicFix}${pKey}`,
        privateKey: `${privateFix}${sKey}`,
      });
    });
  }
}
