import { Op } from 'sequelize';
import ApiKeyModel from '../../core/database/models/api-key.model';
import UserModel from '../../core/database/models/user.model';
import { API_KEY_TYPE } from '../../core/types/enums';
import { ApiContext } from '../../core/types/models/auth.representation';
import OrganizationModel from '../database/models/organization.model';

export async function getApiKeyInfo(
  apiKey: string,
): Promise<ApiContext | undefined> {
  const apiKeyRecord = await ApiKeyModel.findOne({
    where: {
      [Op.or]: [
        {
          testSecretKey: apiKey,
        },
        {
          testPublicKey: apiKey,
        },
        {
          liveSecretKey: apiKey,
        },
        {
          livePublicKey: apiKey,
        },
      ],
    },
  });

  if (apiKeyRecord) {
    const organization = await OrganizationModel.findOne({
      where: {
        id: apiKeyRecord.dataValues.ownerId,
      },
    });
    const owner = await UserModel.findOne({
      where: {
        id: organization?.dataValues.ownerId,
      },
    });

    return {
      isPublicKey: apiKey.includes('pk_'),
      type: apiKey.includes('test_') ? API_KEY_TYPE.TEST : API_KEY_TYPE.LIVE,
      apiKey,
      organizationId: apiKeyRecord.dataValues.ownerId,
      organizationOwnerId: organization?.dataValues.ownerId,
      ownerEmail: owner?.emailAddress ?? '',
    };
  }
}
