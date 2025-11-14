import { Injectable } from '@nestjs/common';
import { AppInputException } from '../../core/exceptions';
import {
  ApiKeyResponse,
  ApiKeysResponse,
} from '../../core/http/responses/models/api-key.response';
import { API_KEY_TYPE } from '../../core/types/enums';
import { ApiContext } from '../../core/types/models/auth.representation';
import { IApiKeyService } from './api-key.interface';

@Injectable()
export class TestApiKeyService implements IApiKeyService {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  async generateApiKey(params: {
    organizationId: string;
  }): Promise<ApiKeysResponse> {
    throw new AppInputException('API key not allowed in Dev Environment!!!');
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  async reGenerateApiKey(params: {
    organizationId: string;
    type: API_KEY_TYPE;
  }): Promise<ApiKeyResponse> {
    throw new AppInputException('API key not allowed in Dev Environment!!!');
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  async getApiKeys(params: {
    organizationId: string;
  }): Promise<ApiKeysResponse> {
    throw new AppInputException('API key not allowed in Dev Environment!!!');
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  async getApiKeyInfo(apiKey: string): Promise<ApiContext | undefined> {
    throw new AppInputException('API key not allowed in Dev Environment!!!');
  }
}
