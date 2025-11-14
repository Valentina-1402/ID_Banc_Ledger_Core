import { APP_REPOSITORIES } from 'src/core/constants';
import { FamilyRepository } from './family.repo';
import { FamilyMemberRepository } from './family-member.repo';
import { FamilyUserTypesRepository } from './family-user-types.repo';

export const FamilyDatabaseRepoProvider = [
  {
    provide: APP_REPOSITORIES.FAMILY,
    useFactory: () => {
      return new FamilyRepository();
    },
  },
  {
    provide: APP_REPOSITORIES.FAMILY_MEMBER,
    useFactory: () => {
      return new FamilyMemberRepository();
    },
  },
  {
    provide: APP_REPOSITORIES.FAMILY_USER_TYPES,
    useFactory: () => {
      return new FamilyUserTypesRepository();
    },
  },
];
