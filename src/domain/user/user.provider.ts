// import { UserRepository } from '../../core/database/repositories/user.repo';
// import { BlacklistedTokenRepository } from '../../core/database/repositories/blacklisted-repository';
import { UserService } from './user.service';

export const userProviders = [
  // UserRepository,
  // BlacklistedTokenRepository,
  UserService,
];
