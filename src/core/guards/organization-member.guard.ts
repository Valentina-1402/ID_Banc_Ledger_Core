import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { AppInputException } from '../exceptions';
import { RevstackOrganizationMembersService } from 'src/apps/revstack/organization/teams/organization-members.service';

@Injectable()
export class OrganizationMemberGuard implements CanActivate {
  constructor(
    private readonly organizationMemberService: RevstackOrganizationMembersService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    try {
      const request = context.switchToHttp().getRequest();
      const organizationId = request.params.organizationId;
      const userId = request.user.userId;
      const isMember =
        await this.organizationMemberService.isOrganizationMember(
          organizationId,
          userId,
        );
      return isMember;
    } catch (error) {
      throw new AppInputException(error.message);
    }
  }
}
