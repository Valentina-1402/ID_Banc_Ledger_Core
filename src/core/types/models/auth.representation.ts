import { API_KEY_TYPE, ORGANIZATION_MEMBER_ROLE } from '../enums';
import { Request } from 'express';

export type ApiContext = {
  apiKey: string;
  type: API_KEY_TYPE;
  isPublicKey: boolean;
  organizationOwnerId: string;
  ownerEmail: string;
  organizationId: string;
};

export type AuthRepresentation = {
  userId: string;
  userName: string;
  useTestEnvironment: boolean;
  context?: ApiContext;
  type?: string;
};

export type RequestWithAuthUser = Request & {
  user: AuthRepresentation;
};

export type RequestWithOrganizationUser = Request & {
  user: AuthRepresentation | null;
  organization: {
    id: string;
    email: string;
    isVerified: boolean;
    memberId: string;
    memberRole: ORGANIZATION_MEMBER_ROLE;
  };
};
