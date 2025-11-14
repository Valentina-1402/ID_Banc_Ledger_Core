import { Request } from '@nestjs/common';
import { USER_TYPE } from '../enums';

export type UserRepresentation = {
  id: string;
  emailAddress: string;
  lastName?: string;
  firstName?: string;
  middleName?: string;
  phoneNumber?: string;
  type: USER_TYPE;
  isActive: boolean;
  emailVerified?: boolean;
  phoneVerified?: boolean;
  isPinSet?: boolean;
  sex?: string;
};

export type RequestWithUser = Request & {
  user: {
    userName: string;
    userId: string;
    type?: USER_TYPE;
  };
};
