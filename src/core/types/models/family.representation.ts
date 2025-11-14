import FamilyMemberModel from 'src/core/database/models/family-member.model';
import FamilyUserTypeModel from 'src/core/database/models/family-user-types.model';
import FamilyModel from 'src/core/database/models/family.model';

/**
 * @type FamilyUserTypesRepresentation
 */
export type FamilyUserTypesRepresentation = {
  id: string;
  type: string;
  group: {
    start: number;
    end: number;
  };
};

/**
 * @type FamilyCreationRepresentation
 */
export type FamilyCreationRepresentation = {
  created: boolean;
  record: FamilyModel | {};
  id: string;
};

/**
 * @type FamilyUpdateRepresentation
 */
export type FamilyUpdateRepresentation = {
  updated: boolean;
  record: FamilyModel | {};
  id: string;
  changes: string[];
};

/**
 * @type AddFamilyMemberRepresentation
 */
export type AddFamilyMemberRepresentation = {
  created: boolean;
  record: FamilyMemberModel | {};
  id: string;
  family: FamilyModel | {};
  userType: FamilyUserTypeModel | {};
};

/**
 * @type DeleteFamilyMemberRepresentation
 */
export type DeleteFamilyMemberRepresentation = {
  deleted: boolean;
  record: FamilyMemberModel | {};
  id: string;
};

/**
 * @type GetFamilyMembersRepresentation
 */
export type GetFamilyMembersRepresentation = {
  exists: boolean;
  record: FamilyMemberModel[] | [];
  id: string;
  family: FamilyModel | {};
};
