import { Inject, Injectable } from '@nestjs/common';
import { APP_REPOSITORIES } from 'src/core/constants';
import { FamilyMemberRepository } from 'src/core/database/repositories/family/family-member.repo';
import { FamilyRepository } from 'src/core/database/repositories/family/family.repo';
import { AppInputException } from 'src/core/exceptions';

@Injectable()
export class AdminFamilyService {
  constructor(
    @Inject(APP_REPOSITORIES.FAMILY)
    private readonly familyRepo: FamilyRepository,
    @Inject(APP_REPOSITORIES.FAMILY_MEMBER)
    private readonly familyMemberRepo: FamilyMemberRepository,
  ) {}

  async getFamilyByUserId(userId: string) {
    const familyMember = await this.familyMemberRepo.findOne({
      where: {
        userId,
      },
    });
    if (!familyMember)
      throw new AppInputException(
        'A family member with the user id does not exists.',
      );
    const family = await this.familyRepo.findByPk(familyMember.familyId);
    return family ?? undefined;
  }
}

// ...
