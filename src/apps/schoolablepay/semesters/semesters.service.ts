import { Inject, Injectable } from '@nestjs/common';
import { APP_REPOSITORIES } from 'src/core/constants';
import { SchoolablePaySchoolRepository } from 'src/core/database/repositories/schoolable-pay/schoolable-pay-schools.repo';
import { SchoolablePaySemestersRepository } from 'src/core/database/repositories/schoolable-pay/schoolable-pay-semesters.repo';
import { SchoolablePaySemesterQueryDto } from '../dto/schoolablepay.query.dto';
import { Op } from 'sequelize';
import {
  CreateSchoolablePaySemesterDto,
  UpdateSchoolablePaySemesterDto,
} from '../dto/schoolablepay.shared.dto';
import { AppInputException } from 'src/core/exceptions';
import SchoolablePaySemestersModel from 'src/core/database/models/schoolablepay-semesters.model';
import { SchoolablePayService } from '../schoolablepay.service';

@Injectable()
export class SchoolablePaySemesterService {
  constructor(
    @Inject(APP_REPOSITORIES.SCHOOLABLEPAY_SCHOOLS)
    private readonly schoolRepo: SchoolablePaySchoolRepository,
    @Inject(APP_REPOSITORIES.SCHOOLABLEPAY_SEMESTERS)
    private readonly semesterRepo: SchoolablePaySemestersRepository,
    private readonly schoolService: SchoolablePayService,
  ) {}

  async findAllSemesters(query: SchoolablePaySemesterQueryDto) {
    const condition: any = { schoolId: null };
    if (query.schoolId) condition.schoolId = query.schoolId;
    const semesters = await this.semesterRepo.findAll({
      where: {
        [Op.or]: condition,
      },
      order: [['semesterName', 'ASC']],
    });
    if (!semesters) return [];

    return semesters;
  }

  async createSchoolSemester(
    params: CreateSchoolablePaySemesterDto,
    schoolId: string,
  ) {
    const school = await this.schoolRepo.findByPk(schoolId);
    if (!school) throw new AppInputException('School does not exists.');

    const semesterExists = await this.semesterRepo.findOne({
      where: {
        semesterName: params.semesterName,
        schoolId,
      },
    });
    if (semesterExists)
      throw new AppInputException('Semester exists for this school.');

    const semesterCreated = await this.semesterRepo.create({
      semesterName: params.semesterName,
      schoolId: school.id,
      semesterAlias: params.semesterAlias ?? '',
    });

    return semesterCreated;
  }

  async updateSchoolSemester(
    semesterId: string,
    schoolId: string,
    params: UpdateSchoolablePaySemesterDto,
  ) {
    const school = await this.schoolRepo.findByPk(schoolId);
    if (!school) throw new AppInputException('School does not exists.');

    const semester = await this.semesterRepo.findOne({
      where: {
        id: semesterId,
      },
    });

    if (!semester) throw new AppInputException('Semester does not exits');

    if (semester.schoolId != school.id && semester.schoolId == null) {
      // recreate for this school
      const semesterCreated = await this.semesterRepo.create({
        semesterName: params.semesterName ?? semester.semesterName,
        semesterAlias: params.semesterAlias ?? semester.semesterAlias,
        schoolId: school.id,
        isActive: params.isActive ?? false,
      });
      return semesterCreated;
    } else {
      semester.semesterName = params.semesterName ?? semester.semesterName;
      semester.semesterAlias = params.semesterAlias ?? semester.semesterAlias;
      semester.isActive = params.isActive ?? semester.isActive;

      await this.semesterRepo.update(
        {
          semesterName: semester.semesterName,
          semesterAlias: semester.semesterAlias,
          isActive: semester.isActive,
        },
        {
          where: {
            id: semester.id,
          },
        },
      );
      return semester;
    }
  }

  async findSemesterById(semesterId: string) {
    const semester = await this.semesterRepo.findOne({
      where: {
        id: semesterId,
      },
    });

    if (!semester)
      throw new AppInputException('School Semester does not exists.');

    const response: SchoolablePaySemestersModel | any = semester;

    if (semester.schoolId != null) {
      response.school = await this.schoolService.findById(semester.schoolId);
    }

    return response;
  }
}
