import * as dotenv from 'dotenv';

dotenv.config();

export const jwtConstants = {
  secret: process.env.JWT_SECRET || 'CNNFVkerucjkercjrekkj32kwje&HGGH',
  expiresIn: process.env.JWT_EXPIRES_IN || '3d',
};
