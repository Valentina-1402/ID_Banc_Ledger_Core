import BlacklistedTokenModel from '../models/blacklisted-tokens.model';
import { ModelRepository } from './repository';

export class BlacklistedTokenRepository extends ModelRepository<BlacklistedTokenModel> {
  constructor() {
    super(BlacklistedTokenModel.name, BlacklistedTokenModel.tableName);
    this.initFields(BlacklistedTokenModel);
  }
}
