import { forwardRef, Inject, Injectable } from '@nestjs/common';
import {
  SchoolablePayK12RegistrationDto,
  SchoolablePayK12RegistrationGroupDto,
} from '../dto/schoolablepay.k12.dto';
import { APP_REPOSITORIES } from 'src/core/constants';
import { SchoolablePaySchoolRepository } from 'src/core/database/repositories/schoolable-pay/schoolable-pay-schools.repo';
import { SchoolablePayK12Service } from '../k12/schoolablepay-k12.service';
import { SchoolablePaySchoolGroupsRepository } from 'src/core/database/repositories/schoolable-pay/schoolable-pay-school-groups.repo';
import { SchoolablePayService } from '../schoolablepay.service';
import {
  SchoolablePayTertiaryRegistrationDto,
  SchoolablePayTertiaryRegistrationGroupDto,
} from '../dto/schoolablepay.tertiary.dto';
import {
  HttpFullQuery,
  HttpResourceQuery,
} from 'src/core/utils/paginator/query-dto';
import { AppInputException } from 'src/core/exceptions';
import { UpdateGroupSchoolAuthTypeDto } from './dto/index.dto';

@Injectable()
export class SchoolablePaySchoolGroupService {
  constructor(
    @Inject(APP_REPOSITORIES.SCHOOLABLEPAY_SCHOOLS)
    private readonly schoolRepo: SchoolablePaySchoolRepository,
    private readonly schoolK12Service: SchoolablePayK12Service,
    @Inject(APP_REPOSITORIES.SCHOOLABLEPAY_SCHOOL_GROUPS)
    private readonly schoolGroupRepo: SchoolablePaySchoolGroupsRepository,
    @Inject(forwardRef(() => SchoolablePayService))
    private readonly schoolService: SchoolablePayService,
  ) {}

  async registerK12School(
    params: SchoolablePayK12RegistrationGroupDto,
    schoolId: string,
  ) {
    const school = await this.schoolK12Service.findById(schoolId);
    const payload: SchoolablePayK12RegistrationDto = {
      ownerId: school.ownerId,
      ...params,
    };
    const registerSchool = await this.schoolK12Service.registerK12School(
      payload,
    );
    await this.schoolGroupRepo.create({
      schoolId: registerSchool.id,
      parentSchoolId: school.id,
    });

    return registerSchool;
  }

  async registerTetiarySchool(
    params: SchoolablePayTertiaryRegistrationGroupDto,
    schoolId: string,
  ) {
    const school = await this.schoolService.findById(schoolId);
    const payload: SchoolablePayTertiaryRegistrationDto = {
      ownerId: school.ownerId,
      ...params,
    };
    const registerSchool = await this.schoolService.registerTertiarySchool(
      payload,
    );
    await this.schoolGroupRepo.create({
      schoolId: registerSchool.id,
      parentSchoolId: school.id,
    });

    return registerSchool;
  }

  async getSchools(
    params: {
      queryInput: HttpFullQuery;
    },
    schoolId: string,
  ) {
    const school = await this.schoolRepo.findByPk(schoolId);
    if (!school) throw new AppInputException('School does not exists.');

    const mergedInput = HttpResourceQuery.mergeQueryFilter(params.queryInput, {
      $and: [
        {
          parentSchoolId: schoolId,
          isActive: true,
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
      return await this.schoolGroupRepo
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
      return await this.schoolGroupRepo.query(filter).execute();
    }
  }

  async updateAuthType(params: UpdateGroupSchoolAuthTypeDto, schoolId: string) {
    const group = await this.schoolGroupRepo.findOne({
      where: {
        parentSchoolId: schoolId,
        schoolId: params.groupSchoolId,
        isActive: true,
      },
    });
    if (!group) throw new AppInputException('School group does not exists.');
    group.authType = params.authType;
    await group.save();

    return group;
  }

  async disableSchool(params: { parentSchoolId: string; schoolId: string }) {
    const group = await this.schoolGroupRepo.findOne({
      where: params,
    });
    if (!group) throw new AppInputException('School group does not exists.');
    group.isActive = false;
    await group.save();
    return group;
  }
}
