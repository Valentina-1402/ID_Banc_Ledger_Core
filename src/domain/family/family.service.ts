/* eslint-disable @typescript-eslint/no-explicit-any */
import { Inject, Injectable, Logger } from '@nestjs/common';
import { APP_REPOSITORIES } from 'src/core/constants';
import { FamilyUserTypesRepresentation } from 'src/core/types/models/family.representation';
import { FamilyResponseStruct } from './struct/family.response.struct';
import FamilyUserTypeModel from 'src/core/database/models/family-user-types.model';
import { CreateFamilyDto } from './dto/create.family.dto';
import FamilyModel from 'src/core/database/models/family.model';
import FamilyMemberModel from 'src/core/database/models/family-member.model';
import { GenerateFamilyUniqueId } from './family.func';
import { UpdateFamilyDto } from './dto/update.family.dto';
import { AppInputException } from 'src/core/exceptions';
import { CreateFamilyMemberDto } from './dto/create.family.member.dto';
import { FamilyRepository } from 'src/core/database/repositories/family/family.repo';
import { FamilyMemberRepository } from 'src/core/database/repositories/family/family-member.repo';
import { FamilyUserTypesRepository } from 'src/core/database/repositories/family/family-user-types.repo';
import { UpdateFamilyMemberDto } from './dto/update.family.member.dto';
import { UserRepository } from 'src/core/database/repositories/user.repo';
import { HttpFullQuery, HttpResourceQuery } from 'src/core/utils/paginator/query-dto';
import { Op } from 'sequelize';

@Injectable()
export class FamilyService {
  private logger = new Logger('FamilyService');

  constructor(
    @Inject(APP_REPOSITORIES.FAMILY)
    private readonly familyRepo: FamilyRepository,
    @Inject(APP_REPOSITORIES.FAMILY_MEMBER)
    private readonly familyMemberRepo: FamilyMemberRepository,
    @Inject(APP_REPOSITORIES.FAMILY_USER_TYPES)
    private readonly familyUserTypeRepo: FamilyUserTypesRepository,
    @Inject(APP_REPOSITORIES.USER)
    private readonly userRepo: UserRepository,
  ) {}

  async getFamilyUserTypes(): Promise<{
    family_user_types: FamilyUserTypesRepresentation[];
    exists: boolean;
  }> {
    let responses = [];

    const family_user_types = await this.familyUserTypeRepo.findAll({
      where: { is_active: true },
    });

    const TYPES_EXISTS =
      Array.isArray(family_user_types) && family_user_types.length > 0
        ? true
        : false;

    if (TYPES_EXISTS) {
      responses = family_user_types.map(
        (response: FamilyUserTypeModel): FamilyUserTypesRepresentation => {
          return {
            id: response.id,
            type: response.typeName,
            group: {
              start: response.startAge,
              end: response.endAge,
            },
          };
        },
      );
    } else {
      this.logger.log(
        'Family user types record not found. Please run migration and seed add-family-user-types.js',
      );

      responses.push(FamilyResponseStruct.familyUserTypesNotFound());
    }

    return {
      family_user_types: responses,
      exists: TYPES_EXISTS,
    };
  }

  async create(body: CreateFamilyDto) {
    const UNIQUEID = GenerateFamilyUniqueId(body.familyName);

    this.userIdRequired(body);

    const family = await this.familyRepo.findOne({
      where: {
        unique_id: UNIQUEID,
        created_by: body.userId,
      },
    });

    if (family)
      throw new AppInputException('This family exists and cannot be created.');

    return await this.familyRepo.create({
      familyName: body.familyName,
      familyDescription: body.familyDescription,
      createdBy: body.userId,
      uniqueId: UNIQUEID,
    });
  }

  async getById(familyId: string) {
    const family = await this.familyRepo.findOne({
      where: {
        id: familyId,
      },
    });

    if (!family) throw new AppInputException('This family does not exists.');

    return family;
  }

  async update(body: UpdateFamilyDto) {
    this.userIdRequired(body);

    const family = await this.familyRepo.findOne({
      where: {
        id: body.familyId,
        createdBy: body.userId,
      },
    });

    if (!family)
      throw new AppInputException('This family exists and cannot be created.');

    const update: FamilyModel | any = {
      familyName: family.familyName,
      familyDescription: body.familyDescription ?? family.familyDescription,
      uniqueId: family.uniqueId,
    };

    if (body.familyName && body.familyName != family.familyName) {
      const UNIQUEID = GenerateFamilyUniqueId(body.familyName);

      // const family_name_in_use = await this.familyRepo.findOne({
      //   where: {
      //     unique_id: UNIQUEID,
      //     created_by: body.userId,
      //   },
      // });

      // if (family_name_in_use)
      //   throw new AppInputException('Family name already in use by this user.');

      update.uniqueId = UNIQUEID;
      update.familyName = body.familyName;
    }

    await this.familyRepo.update(update, {
      where: {
        id: body.familyId,
      },
    });

    return await this.getById(body.familyId);
  }

  async addFamilyMember(body: CreateFamilyMemberDto) {
    const family = await this.familyRepo.findOne({
      where: {
        id: body.familyId,
      },
    });

    if (!family)
      throw new AppInputException(
        'This family does not exists and cannot be created.',
      );

    const userType = await this.familyUserTypeRepo.findByPk(body.userTypeId);

    if (!userType)
      throw new AppInputException('Family User Type is not valid.');

    if (body.age < userType.startAge)
      throw new AppInputException(
        `Family member age cannot be less than ${userType.startAge} for ${userType.typeName}`,
      );

    if (userType.typeName.toUpperCase() == 'ORGANIZER') {
      const hasOrganizer = await this.familyMemberRepo.findOne({
        where: {
          familyId: body.familyId,
          familyUserTypeId: body.userTypeId,
        },
      });

      if (hasOrganizer)
        throw new AppInputException(
          `Family member cannot be an organizer. There exists an organizer for this family.`,
        );
    }

    return await this.familyMemberRepo.create({
      familyId: body.familyId,
      familyUserTypeId: body.userTypeId,
      familyUserType: userType,
      firstName: body.firstName,
      lastName: body.lastName,
      age: body.age,
    });
  }

  async addFamilyChild(
    familyId: string,
    userId: string,
    replaceIfExist = false,
  ) {
    return await this.createFamilyMemberByType('Minor', familyId, userId, {
      replaceIfExists: replaceIfExist,
    });
  }

  async addFamilyParent(familyId: string, userId: string) {
    return await this.createFamilyMemberByType('Adult', familyId, userId);
  }

  async getFamilyParent(familyId: string) {
    const family = await this.familyRepo.findOne({
      where: {
        id: familyId,
      },
    });
    if (!family) throw new AppInputException('Family does not exists.');
    const memberType = await this.familyUserTypeRepo.findOne({
      where: {
        typeName: 'Adult',
      },
    });
    const familyMember = await this.familyMemberRepo.findOne({
      where: {
        familyId,
        familyUserTypeId: memberType?.id,
      },
    });
    if (!familyMember) return {};
    return familyMember;
  }

  async getFamilyParents(familyId: string) {
    const family = await this.familyRepo.findOne({
      where: {
        id: familyId,
      },
    });
    if (!family) throw new AppInputException('Family does not exists.');
    const memberType = await this.familyUserTypeRepo.findOne({
      where: {
        typeName: 'Adult',
      },
    });
    const familyMembers = await this.familyMemberRepo.findAll({
      where: {
        familyId,
        [Op.or]: [
          {familyUserTypeId: memberType?.id},
          {legacyFamilyRole: 'GUARDIAN_FAMILY_ROLE'},
        ]
        ,
      },
    });
    if (!familyMembers) return [];
    return familyMembers;
  }

  async getFamilyMembers(familyId: string) {
    const family = await this.getById(familyId);

    const members = await this.familyMemberRepo.findAll({
      where: {
        familyId: family.id,
      },
    });

    return members;
  }

  async getPaginatedFamilyMembers(params: {
    familyId: string;
    queryInput: HttpFullQuery;
  }) {
    const family = await this.getById(params.familyId);

    const mergedInput = HttpResourceQuery.mergeQueryFilter(params.queryInput, {
      $and: [
        {
          familyId: family.id,
        },
      ],
    });

    params.queryInput = mergedInput;

    if (params.queryInput.filterWithJoin) {
      const filter: Record<string, any> = {
        filter: params.queryInput.filterWithJoin.filter,
        pageNumber: params.queryInput.pageNumber,
        pageSize: params.queryInput.pageSize,
        order: params.queryInput.order,
      };
      return await this.familyMemberRepo
        .query(filter)
        .join(params.queryInput.filterWithJoin)
        .execute();
    } else {
      const filter: Record<string, any> = {
        filter: params.queryInput.filter,
        pageNumber: params.queryInput.pageNumber,
        pageSize: params.queryInput.pageSize,
        order: params.queryInput.order,
      };
      return await this.familyMemberRepo.query(filter).execute();
    }
  }

  async getFamilyMemberById(memberId: string) {
    const member = await this.familyMemberRepo.findOne({
      where: {
        id: memberId,
      },
    });

    if (!member) throw new AppInputException('Family member does not exists.');

    return member;
  }

  async deleteOne(memberId: string) {
    const member = await this.familyMemberRepo.findByPk(memberId);

    if (!member) throw new AppInputException('Family member does not exists.');

    await this.familyMemberRepo.destroy({
      where: {
        id: memberId,
      },
    });

    return member;
  }

  async updateFamilyParentByUserId(
    userId: string,
    body: UpdateFamilyMemberDto,
  ) {
    const memberType = await this.familyUserTypeRepo.findOne({
      where: {
        typeName: 'Adult',
      },
    });
    if (!memberType) throw new AppInputException('Adult type does not exists.');
    const member = await this.familyMemberRepo.findOne({
      where: {
        userId,
        familyUserTypeId: memberType.id,
      },
    });
    if (!member) throw new AppInputException('User not a parent.');
    return await this.updateFamilyMember(body, member.id);
  }

  async updateFamilyMember(body: UpdateFamilyMemberDto, memberId: string) {
    const family = await this.getById(body.familyId);
    const member = await this.getFamilyMemberById(memberId);

    // check familyid
    if (member.familyId != family.id)
      throw new AppInputException(
        'Member does not belong to this family and cannot be updated.',
      );

    const update: FamilyMemberModel | any = {
      firstName: body.firstName ?? member.firstName,
      lastName: body.lastName ?? member.lastName,
      age: body.age ?? member.age,
    };

    if (body.userTypeId) {
      const userType = await this.familyUserTypeRepo.findByPk(body.userTypeId);

      if (!userType)
        throw new AppInputException('Family User Type is not valid.');

      if (update.age < userType.startAge)
        throw new AppInputException(
          `Family member age cannot be less than ${userType.startAge} for ${userType.typeName}`,
        );

      if (
        userType.typeName.toUpperCase() == 'ORGANIZER' &&
        member.familyUserTypeId != body.userTypeId
      ) {
        const hasOrganizer = await this.familyMemberRepo.findOne({
          where: {
            familyId: body.familyId,
            familyUserTypeId: body.userTypeId,
          },
        });

        if (hasOrganizer)
          throw new AppInputException(
            `Family member cannot be an organizer. There exists an organizer for this family.`,
          );
      }

      update.familyUserType = userType;
      update.familyUserTypeId = body.userTypeId;
    }

    await this.familyMemberRepo.update(update, {
      where: { id: member.id },
    });

    return await this.getFamilyMemberById(member.id);
  }

  async getFamilyByUserId(userId: string): Promise<FamilyModel | undefined> {
    const memberExists = await this.familyMemberRepo.findOne({
      where: {
        userId,
      },
    });

    if (memberExists) {
      const family = await this.familyRepo.findOne({
        where: {
          id: memberExists.familyId,
        },
      });
      if (family) return family;
    } else {
      const family = await this.familyRepo.findOne({
        where: {
          createdBy: userId,
        },
      });

      if (family) return family;
    }
  }

  private userIdRequired(body: any) {
    if (!body.userId)
      throw new AppInputException('UserId is required to create a family.');
  }

  private async createFamilyMemberByType(
    type: string,
    familyId: string,
    userId: string,
    options?: {
      replaceIfExists: boolean;
    },
  ) {
    const family = await this.familyRepo.findOne({
      where: {
        id: familyId,
      },
    });
    if (!family) throw new AppInputException('Family does not exists.');
    const memberType = await this.familyUserTypeRepo.findOne({
      where: {
        typeName: type,
      },
    });
    if (!memberType)
      throw new AppInputException('Member ' + type + ' type does not exists.');
    const user = await this.userRepo.findByPk(userId);
    if (!user) throw new AppInputException('User does not exists.');
    const memberExists = await this.familyMemberRepo.findOne({
      where: {
        familyId,
        userId: user.id,
      },
    });
    if (memberExists) {
      if (options && options.replaceIfExists) {
        memberExists.familyId = familyId;
        memberExists.familyUserTypeId = memberType.id;
        await memberExists.save();
      } else {
        throw new AppInputException('This user already exists for a family.');
      }
    }
    return await this.familyMemberRepo.create({
      familyId,
      familyUserTypeId: memberType.id,
      familyUserType: memberType,
      firstName: user.firstName,
      lastName: user.lastName,
      userId: user.id,
      age: memberType.startAge,
    });
  }
}
