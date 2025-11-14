import { ModelRepository } from './repository';
import UserModel from '../models/user.model';
import { UserJoinQueryBuilder } from './joins/users.builder';
import { FilterQueryOrder } from 'src/core/types/types';

export class UserRepository extends ModelRepository<UserModel> {
  constructor() {
    super(UserModel.name, UserModel.tableName ?? 'users');
    this.initFields(UserModel, ['password', 'pin']);
  }

  query(
    input:
      | {
          order?: FilterQueryOrder;
          pageSize?: number;
          pageNumber?: number;
          filter?: Record<string, unknown>;
        }
      | undefined,
  ): UserJoinQueryBuilder<UserModel> {
    const queryBuilder = new UserJoinQueryBuilder<UserModel>(
      UserModel.tableName,
    );

    return queryBuilder.query(input);
  }
}
