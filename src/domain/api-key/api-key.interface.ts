import { API_KEY_TYPE } from '../../core/types/enums';
import { ApiContext } from '../../core/types/models/auth.representation';
import {
  ApiKeyResponse,
  ApiKeysResponse,
} from '../../core/http/responses/models/api-key.response';

export interface IApiKeyService {
  generateApiKey(params: { organizationId: string }): Promise<ApiKeysResponse>;
  reGenerateApiKey(params: {
    organizationId: string;
    type: API_KEY_TYPE;
  }): Promise<ApiKeyResponse>;
  getApiKeys(params: { organizationId: string }): Promise<ApiKeysResponse>;
  getApiKeyInfo(apiKey: string): Promise<ApiContext | undefined>;
}
