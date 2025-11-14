/* eslint-disable @typescript-eslint/no-explicit-any */
import { Inject, Injectable } from '@nestjs/common';
import {
  AddParentToFamilyDto,
  AddStudentToFamilyDto,
  CreateSchoolFamilyDto,
  DeleteSchoolFamilyMemberDto,
  MoveStudentToFamilyDto,
  UpdateFamilyParentInformationDto,
} from './dto/index.dto';
import { APP_REPOSITORIES } from 'src/core/constants';
import { SchoolablePayFamiliesRepository } from 'src/core/database/repositories/schoolable-pay/schoolable-pay-families.repo';
import { SchoolablePayStudentFamilyRepository } from 'src/core/database/repositories/schoolable-pay/schoolable-pay-student-family.repo';
import { FamilyService } from 'src/domain/family/family.service';
import { FamilyMemberRepository } from 'src/core/database/repositories/family/family-member.repo';
import { FamilyRepository } from 'src/core/database/repositories/family/family.repo';
import { SchoolablePayStudentRepository } from 'src/core/database/repositories/schoolable-pay/schoolable-pay-students.repo';
import { AppInputException } from 'src/core/exceptions';
import { WalletService } from 'src/domain/wallet/wallet.service';
import { SchoolablePaySchoolRepository } from 'src/core/database/repositories/schoolable-pay/schoolable-pay-schools.repo';
import { UserService } from 'src/domain/user/user.service';
import { UserRepository } from 'src/core/database/repositories/user.repo';
import {
  HttpFullQuery,
  HttpResourceQuery,
  PaginationQueryDto,
} from 'src/core/utils/paginator/query-dto';
import { GenerateFamilyUniqueId } from 'src/domain/family/family.func';
import { PaginatedResponseWithJoins } from 'src/core/types/types';
import SchoolablePayStudentFamilyModel from 'src/core/database/models/schoolablepay-student-family.model';
import { TransactionByWalletDto } from 'src/domain/wallet/dto/wallet.dto';
import SchoolablePayK12InvoicesModel from 'src/core/database/models/schoolablepay-k12-invoices.model';
import { SchoolablePayK12InvoiceRepository } from 'src/core/database/repositories/schoolable-pay/schoolable-pay-k12-invoices.repo';
import { APP_LABELS } from 'src/core/types/apps';

@Injectable()
export class SchoolablePayFamilyService {
  constructor(
    @Inject(APP_REPOSITORIES.FAMILY)
    private readonly familyRepo: FamilyRepository,
    private readonly familyService: FamilyService,
    @Inject(APP_REPOSITORIES.SCHOOLABLEPAY_FAMILIES)
    private readonly schoolFamilyRepo: SchoolablePayFamiliesRepository,
    @Inject(APP_REPOSITORIES.SCHOOLABLEPAY_STUDENT_FAMILY)
    private readonly studentFamilyRepo: SchoolablePayStudentFamilyRepository,
    @Inject(APP_REPOSITORIES.FAMILY_MEMBER)
    private readonly familyMemberRepo: FamilyMemberRepository,
    @Inject(APP_REPOSITORIES.SCHOOLABLEPAY_STUDENTS)
    private readonly studentsRepo: SchoolablePayStudentRepository,
    private readonly walletService: WalletService,
    @Inject(APP_REPOSITORIES.SCHOOLABLEPAY_SCHOOLS)
    private readonly schoolRepo: SchoolablePaySchoolRepository,
    private readonly userService: UserService,
    @Inject(APP_REPOSITORIES.USER)
    private readonly userRepository: UserRepository,
    @Inject(APP_REPOSITORIES.SCHOOLABLEPAY_K12_INVOICES)
    private readonly k12InvoiceModel: SchoolablePayK12InvoiceRepository,
  ) {}

  async getStudentFamily(studentId: string) {
    const student = await this.studentsRepo.findOne({
      where: {
        id: studentId,
      },
    });
    if (!student) throw new AppInputException('Student does not exists.');

    const studentFamily = await this.studentFamilyRepo.findOne({
      where: {
        studentId,
      },
    });
    if (!studentFamily) return { family: {}, student };
    const family = await this.familyRepo.findByPk(studentFamily.familyId);
    const schoolFamily = await this.schoolFamilyRepo.findOne({
      where: {
        familyId: studentFamily.familyId,
        schoolId: studentFamily.schoolId,
      },
    });
    return {
      family: {
        id: family?.id,
        name: family?.familyName,
        description: family?.familyDescription,
        walletId: schoolFamily?.walletId ?? '',
        walletSnapshot: schoolFamily?.walletSnapshot ?? {},
      },
      student,
    };
  }

  async getFamily(familyId: string, schoolId: string) {
    const {schoolFamily} = await this.isFamilyAndSchool(familyId, schoolId);
    const family = await this.familyRepo.findByPk(familyId);
    if (!family) throw new AppInputException('Family does not exists on core.');
    const wallet = await this.walletService.getUserAccountByWalletId(schoolFamily.walletId);
    const response = {
      id: familyId,
      family: family.familyName,
      description: family.familyDescription,
      walletId: schoolFamily.walletId,
      accountNumber: schoolFamily.walletSnapshot.accountNumber,
      nubanAccountNumber: schoolFamily.walletSnapshot.nubanAccountNumber,
      accountName: wallet.accountName,
      balance: wallet.balance,
      walletProvider: wallet.walletProviders,
    };
    return response;
  }

  async getStudentsByFamilyId(
    params: {
      queryInput: HttpFullQuery;
      familyId: string;
    },
    schoolId: string,
  ): Promise<PaginatedResponseWithJoins<SchoolablePayStudentFamilyModel>> {
    const mergedInput = HttpResourceQuery.mergeQueryFilter(params.queryInput, {
      $and: [
        {
          familyId: params.familyId,
          schoolId,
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
      return await this.studentFamilyRepo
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
      return await this.studentFamilyRepo.query(filter).execute();
    }
  }

  async getFamilyMembers(
    params: {
      queryInput: HttpFullQuery;
      familyId: string;
    },
    schoolId: string,
  ) {
    const mergedInput = HttpResourceQuery.mergeQueryFilter(params.queryInput, {
      $and: [
        {
          familyId: params.familyId,
          schoolId,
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
      return await this.studentFamilyRepo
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
      return await this.studentFamilyRepo.query(filter).execute();
    }
  }

  async createSchoolFamily(params: CreateSchoolFamilyDto, schoolId: string) {
    const school = await this.schoolRepo.findByPk(schoolId);
    if (!school) throw new AppInputException('School does not exists.');
    const UNIQUEID = GenerateFamilyUniqueId(
      `${school.schoolName} ${params.familyName}`,
    );

    let family;

    if (params.familyId) {
      family = await this.familyRepo.findByPk(params.familyId);
      if (!family)
        throw new AppInputException('Family does not exists with this ID');
      // Check school family
      const schoolFamily = await this.schoolFamilyRepo.findOne({
        where: {
          schoolId,
          familyId: params.familyId,
        },
      });
      if (schoolFamily) return family;
    } else {
      family = await this.familyRepo.create({
        familyName: params.familyName,
        familyDescription: params.familyDescription,
        createdBy: school.ownerId,
        uniqueId: UNIQUEID,
      });
    }

    const { accountNumber, nubanAccountNumber, walletId } =
      await this.createFamilyWallet(
        {
          ownerId: school.ownerId,
          accountName: `Schoolable - ${school.schoolName} - Family - ${params.familyName}`,
          currency: 'NGN',
          organizationId: school.orgId,
          appId: APP_LABELS.SCHOOLABLEPAY_APP,
        },
      );

    await this.schoolFamilyRepo.create({
      walletId,
      schoolId,
      organizationId: school.orgId,
      familyId: family.id,
      walletSnapshot: {
        accountNumber,
        nubanAccountNumber,
      },
    });

    return family;
  }

  async addParentToFamily(params: AddParentToFamilyDto, schoolId: string) {
    const family = await this.familyRepo.findByPk(params.familyId);
    if (!family) throw new AppInputException('Family does not exists.');
    const student = await this.studentsRepo.findOne({
      where: {
        id: params.studentId,
        schoolId,
      },
    });
    if (!student)
      throw new AppInputException('Student does not exists for this school');
    // check within the school
    const schoolFamily = await this.schoolFamilyRepo.findOne({
      where: {
        schoolId,
        familyId: params.familyId,
      },
    });
    if (!schoolFamily) {
      await this.addFamilyToSchool(student, { familyId: family.id });
    }
    const studentFamily = await this.studentFamilyRepo.findOne({
      where: {
        studentId: params.studentId,
        familyId: params.familyId,
        schoolId,
      },
    });
    let parentId = '';
    if (params.userId) {
      // check family member
      const familyMember = await this.familyMemberRepo.findOne({
        where: {
          userId: params.userId,
          familyId: params.familyId,
        },
      });
      if (!familyMember) {
        await this.familyService.addFamilyParent(
          params.familyId,
          params.userId,
        );
      }
      parentId = params.userId;
    } else {
      if (!params.email && !params.phoneNumber)
        throw new AppInputException(
          'Parent email or phone number is required.',
        );
      const userPayload: any = {};
      if (params.email) userPayload.emailAddress = params.email;
      if (params.phoneNumber) userPayload.phoneNumber = params.phoneNumber;
      let user = await this.userService.findByEmailOrPhoneNumber(userPayload);
      if (!user) {
        userPayload.firstName = params.firstName;
        userPayload.lastName = params.surname;
        user = await this.userService.createUser(userPayload);
        await this.userRepository.update(
          {
            middleName: params.middleName ?? '',
            sex: params.gender ?? '',
          },
          {
            where: {
              id: user?.id,
            },
          },
        );
      }
      parentId = user?.id ?? '';
      await this.familyService.addFamilyParent(params.familyId, parentId);
    }
    if (!studentFamily) {
      await this.studentFamilyRepo.create({
        studentId: params.studentId,
        familyId: params.familyId,
        schoolId,
        parentId,
      });
    } else {
      if (studentFamily.parentId == '' || studentFamily.parentId == null) {
        studentFamily.parentId = parentId;
        await studentFamily.save();
      }
    }

    return {
      parentId,
      family: {
        id: family?.id,
        name: family?.familyName,
        description: family?.familyDescription,
        walletId: schoolFamily?.walletId ?? '',
        walletSnapshot: schoolFamily?.walletSnapshot ?? {},
      },
      student,
    };
  }

  async addStudentToFamily(params: AddStudentToFamilyDto, schoolId: string) {
    const student = await this.studentsRepo.findOne({
      where: {
        id: params.studentId,
        schoolId,
      },
    });
    if (!student)
      throw new AppInputException('Student does not exists for this school.');
    const family = await this.familyRepo.findByPk(params.familyId);
    if (!family) throw new AppInputException('Family does not exists');
    // check within the school
    const schoolFamily = await this.schoolFamilyRepo.findOne({
      where: {
        schoolId,
        familyId: params.familyId,
      },
    });
    if (!schoolFamily) {
      await this.addFamilyToSchool(student, { familyId: family.id });
    }
    const studentFamily = await this.studentFamilyRepo.findOne({
      where: {
        studentId: params.studentId,
        familyId: params.familyId,
        schoolId,
      },
    });
    if (!studentFamily) {
      const parent: any = await this.familyService.getFamilyParent(
        params.familyId,
      );
      const parentId = parent.userId ?? '';
      await this.studentFamilyRepo.create({
        studentId: params.studentId,
        familyId: params.familyId,
        schoolId,
        parentId,
      });
    }
    return {
      family: {
        id: family?.id,
        name: family?.familyName,
        description: family?.familyDescription,
        walletId: schoolFamily?.walletId ?? '',
        walletSnapshot: schoolFamily?.walletSnapshot ?? {},
      },
      student,
    };
  }

  async moveStudentToAnotherFamily(params: MoveStudentToFamilyDto) {
    const student = await this.studentsRepo.findOne({
      where: {
        id: params.studentId,
      },
    });
    if (!student) throw new AppInputException('Student does not exists.');
    const family = await this.familyRepo.findByPk(params.familyId);
    if (!family) throw new AppInputException('Family does not exists.');
    // check if student belongs to a family
    const studentFamily = await this.studentFamilyRepo.findOne({
      where: {
        studentId: params.studentId,
      },
    });
    if (!studentFamily)
      throw new AppInputException('Student does not belong to any family');
    // check if family exists within school
    const schoolFamily = await this.schoolFamilyRepo.findOne({
      where: {
        familyId: params.familyId,
        schoolId: student.schoolId,
      },
    });
    if (!schoolFamily) {
      await this.addFamilyToSchool(student, params);
    }
    // update student family
    studentFamily.familyId = params.familyId;
    await studentFamily.save();
    return {
      family: {
        id: family?.id,
        name: family?.familyName,
        description: family?.familyDescription,
        walletId: schoolFamily?.walletId ?? '',
        walletSnapshot: schoolFamily?.walletSnapshot ?? {},
      },
      student,
    };
  }

  async getSchoolFamilies(queryInput: HttpFullQuery, schoolId: string) {
    let response;
    if (queryInput.filterWithJoin) {
      response = await this.schoolFamilyRepo
        .query({
          filter: {
            isArchieved: false,
            schoolId,
            ...queryInput.filterWithJoin.filter,
          },
          pageNumber: queryInput.pageNumber,
          pageSize: queryInput.pageSize,
          order: queryInput.order,
        })
        .join(queryInput.filterWithJoin)
        .execute();
    } else {
      response = await this.schoolFamilyRepo
        .query({
          filter: { isArchieved: false, schoolId, ...queryInput.filter },
          pageNumber: queryInput.pageNumber,
          pageSize: queryInput.pageSize,
          order: queryInput.order,
        })
        .execute();
    }
    if (response.list.length > 0) {
      response.list = await Promise.all(response.list.map(async (res: any)=>{
        const [members] = await this.schoolFamilyRepo.sequelizeInstance.query(`SELECT COUNT(*) FROM family_members WHERE family_id = '${res.data.familyId}'`);
        const row: any = members[0];
        res.data.members = row.count;
        return res;
      }));
    }
    return response;
  }

  async updateParentInformation(
    userId: string,
    params: UpdateFamilyParentInformationDto,
    schoolId: string,
  ) {
    const user = await this.userService.findById(userId);
    if (!user) throw new AppInputException('User does not exists.');
    const schoolFamily = await this.schoolFamilyRepo.findOne({
      where: {
        schoolId,
        familyId: params.familyId,
      },
    });
    if (!schoolFamily)
      throw new AppInputException('Family does not exists within this school.');
    const member = await this.familyMemberRepo.findOne({
      where: {
        userId,
        familyId: params.familyId,
      },
    });
    if (!member) throw new AppInputException('Family member does not exists');
    await this.familyService.updateFamilyParentByUserId(userId, {
      firstName: params.firstName ?? member.firstName,
      lastName: params.surname ?? member.lastName,
      familyId: member.familyId,
    });
    // update user
    if (params.email && user.emailAddress != params.email) {
      const emailExists = await this.userRepository.findOne({
        where: {
          emailAddress: params.email,
        },
      });
      if (emailExists)
        throw new AppInputException('Email address already in use,');
      await this.userRepository.update(
        {
          emailAddress: params.email,
        },
        {
          where: {
            id: userId,
          },
        },
      );
      user.emailAddress = params.email;
    }

    if (params.phoneNumber && user.phoneNumber != params.phoneNumber) {
      const phoneExists = await this.userRepository.findOne({
        where: {
          phoneNumber: params.phoneNumber,
        },
      });
      if (phoneExists)
        throw new AppInputException('Phone number already in use,');
      await this.userRepository.update(
        {
          phoneNumber: params.phoneNumber,
        },
        {
          where: {
            id: userId,
          },
        },
      );
      user.phoneNumber = params.phoneNumber;
    }

    return user;
  }

  async deleteSchoolFamily(familyId: string, schoolId: string) {
    const {schoolFamily, school} = await this.isFamilyAndSchool(familyId, schoolId);
    // remove
    await schoolFamily.destroy();
    // check family
    const family = await this.familyRepo.findOne({
      where: {
        id: familyId,
        createdBy: school.ownerId,
      },
    });
    // remove family
    if (family) await family.destroy();
    // remove family from students
    await this.studentFamilyRepo.destroy({
      where: {
        familyId,
        schoolId,
      }
    });
    return true;
  }

  async deleteSchoolFamilyMember(params: DeleteSchoolFamilyMemberDto, schoolId: string) {
    await this.isFamilyAndSchool(params.familyId, schoolId);
    const familyMember = await this.familyMemberRepo.findOne({
      where: {
        familyId: params.familyId,
        id: params.memberId,
      },
    });
    if (!familyMember) throw new AppInputException('Family does not have a member with this user id.');
    if (familyMember.userId) {
      // get student 
      const student = await this.studentsRepo.findOne({
        where: {
          userId: familyMember.userId,
        },
      });
      if (student) {
        // remove from student family
        await this.studentFamilyRepo.destroy({
          where: {
            familyId: params.familyId,
            studentId: student.id,
          },
        });
      }
    }
    await familyMember.destroy();
    return true;
  }

  async listFamilyWalletTransactions(params: {
    familyId: string;
    schoolId: string;
    query: PaginationQueryDto;
  }): Promise<PaginatedResponseWithJoins<TransactionByWalletDto>> {

    const {schoolFamily} = await this.isFamilyAndSchool(params.familyId, params.schoolId);
    
    return this.walletService.listWalletTransactionsByAccountNumber({
      query: params.query,
      accountNumber: schoolFamily.walletSnapshot.accountNumber,
    });
  }

  async listFamilyInvoices(
    params: {
      queryInput: HttpFullQuery;
      familyId: string;
      sessionId?: string;
      termId?: string;
    },
    schoolId: string,
  ): Promise<PaginatedResponseWithJoins<SchoolablePayK12InvoicesModel>> {
    const condition: any = {};
    if (params.sessionId) condition.sessionId = params.sessionId;
    if (params.termId) condition.termId = params.termId;
    await this.isFamilyAndSchool(params.familyId, schoolId);
    const children = await this.studentFamilyRepo.findAll({
      where: {
        familyId: params.familyId,
        schoolId,
      },
    });
    if (children.length == 0) return {list: [], vector: 0, total: 0};

    const mergedInput = HttpResourceQuery.mergeQueryFilter(params.queryInput, {
      $and: [
        {
          schoolId,
          ...condition,
          studentId: {
            $in: [...children.map((child:any)=>child.studentId)],
          }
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
      return await this.k12InvoiceModel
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
      return await this.k12InvoiceModel.query(filter).execute();
    }
  }

  private async isFamilyAndSchool(familyId: string, schoolId: string) {
    const school = await this.schoolRepo.findByPk(schoolId);
    if (!school) throw new AppInputException('School does not exists');
    const schoolFamily = await this.schoolFamilyRepo.findOne({
      where: {
        schoolId,
        familyId,
      },
    });
    if (!schoolFamily) throw new AppInputException('This family does not exists in this school.');
    return {school, schoolFamily};
  }

  private async addFamilyToSchool(student: any, params: { familyId: string }) {
    const school = await this.schoolRepo.findByPk(student.schoolId);
    if (!school) throw new AppInputException('School does not exists.');
    // move and create wallet for this family
    const { accountNumber, nubanAccountNumber, walletId } =
      await this.createFamilyWallet(
        {
          ownerId: school.ownerId,
          accountName: `Schoolable - ${school.schoolName} - Family - ${student.surname}`,
          currency: 'NGN',
          organizationId: school.orgId,
          appId: APP_LABELS.SCHOOLABLEPAY_APP,
        },
      );

    await this.schoolFamilyRepo.create({
      walletId,
      schoolId: school.id,
      organizationId: school.orgId,
      familyId: params.familyId,
      walletSnapshot: {
        accountNumber,
        nubanAccountNumber,
      },
    });
  }

  async createFamilyWallet(params: any) {
    return await this.walletService.createNubanOrInternalWalletOnDev(params);
  }
}
