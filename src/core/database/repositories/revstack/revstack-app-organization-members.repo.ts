import { FilterQueryOrder } from "src/core/types/types";
import RevstackAppOrganizationMembersModel from "../../models/revstack-app-organization-members";
import { ModelRepository } from "../repository";
import { RevstackMemberJoinQueryBuilder } from "../joins/revstack-member-builder";

export class RevstackAppOrganizationMembersRepository extends ModelRepository<RevstackAppOrganizationMembersModel> {
  constructor() {
    super(
      RevstackAppOrganizationMembersModel.name,
      RevstackAppOrganizationMembersModel.tableName
    );
    this.initFields(RevstackAppOrganizationMembersModel);
  }

  query(
    input:
      | {
          order?: FilterQueryOrder;
          pageSize?: number;
          pageNumber?: number;
          filter?: Record<string, unknown>;
        }
      | undefined
  ): RevstackMemberJoinQueryBuilder<RevstackAppOrganizationMembersModel> {
    const queryBuilder =
      new RevstackMemberJoinQueryBuilder<RevstackAppOrganizationMembersModel>(
        RevstackAppOrganizationMembersModel.tableName
      );

    return queryBuilder.query(input);
  }
}
