/* eslint-disable @typescript-eslint/no-explicit-any */
import { Inject, Injectable, forwardRef } from '@nestjs/common';
import { APP_REPOSITORIES } from 'src/core/constants';
import { SchoolablePaySchoolRepository } from 'src/core/database/repositories/schoolable-pay/schoolable-pay-schools.repo';
import { SchoolablePayStudentRepository } from 'src/core/database/repositories/schoolable-pay/schoolable-pay-students.repo';
import { UserRepository } from 'src/core/database/repositories/user.repo';
import { OrganizationService } from 'src/domain/organization/organization.service';
import { UserService } from 'src/domain/user/user.service';
import { WalletService } from 'src/domain/wallet/wallet.service';
import { Op } from 'sequelize';
import { AppInputException } from 'src/core/exceptions';
import { SchoolTypes, SchoolablePayService } from '../schoolablepay.service';
import {
  CreateSchoolablePayK12StafDto,
  CreateSchoolablePayK12StudentDto,
  QueryK12SessionDto,
  SchoolablePayK12RegistrationDto,
  UpdateSchoolablePayK12StafDto,
  UpdateSchoolablePayK12StudentDto,
} from '../dto/schoolablepay.k12.dto';
import { StringUtil } from 'src/core/utils/string-util';
import { generateApiKey } from 'generate-api-key';
import { SchoolablePayTermRepository } from 'src/core/database/repositories/schoolable-pay/schoolable-pay-terms.repo';
import { SchoolablePayTermQueryDto } from '../dto/schoolablepay.query.dto';
import {
  AddStudentToSchoolablePayGroup,
  CreateSchoolSessionSchoolablePayDto,
  CreateSchoolablePayGroup,
  RemoveStudentFromSchoolablePayGroup,
  UpdateSchoolSessionSchoolablePayDto,
  UpdateSchoolTermSchoolablePayDto,
  UpdateSchoolablePayGroup,
} from '../dto/schoolablepay.shared.dto';
import SchoolablePayTermModel from 'src/core/database/models/schoolablepay-terms.model';
import { SchoolablePayStaffRepository } from 'src/core/database/repositories/schoolable-pay/schoolable-pay-staffs.repo';
import { SchoolablePayGroupsRepository } from 'src/core/database/repositories/schoolable-pay/schoolable-pay-groups.repo';
import { SchoolablePayStudentsGroupsRepository } from 'src/core/database/repositories/schoolable-pay/schoolable-pay-students-groups.repo';
import { v4 as uuidV4 } from 'uuid';
import { FamilyMemberRepository } from 'src/core/database/repositories/family/family-member.repo';
import { FamilyService } from 'src/domain/family/family.service';
import FamilyModel from 'src/core/database/models/family.model';
import { SchoolablePayFamiliesRepository } from 'src/core/database/repositories/schoolable-pay/schoolable-pay-families.repo';
import { SchoolablePayStudentFamilyRepository } from 'src/core/database/repositories/schoolable-pay/schoolable-pay-student-family.repo';
import { SCHOOLABLE_PAY_FUNDS_TRANSFER_ROLE } from 'src/core/types/enums/schoolablepay.app.enum';
import { InvoiceTaxDiscountRepository } from 'src/core/database/repositories/invoice/invoice-tax-discount.repo';
import { SchoolablePayClassroomsRepository } from 'src/core/database/repositories/schoolable-pay/schoolable-pay-classrooms.repo';
import { SchoolablePayProductDiscountRepository } from 'src/core/database/repositories/schoolable-pay/schoolable-pay-products-discount.repo';
import { ProductService } from 'src/domain/product/product.service';
import { AuthService } from 'src/domain/auth/auth.service';
import { SchoolablePaySessionRepository } from 'src/core/database/repositories/schoolable-pay/schoolable-pay-sessions.repo';
import { SchoolablePayFamilyService } from '../family/schoolablepay-family.service';
import { APP_LABELS } from 'src/core/types/apps';
import { OrganizationMemberService } from 'src/domain/organization/members/organization-members.service';
import { ORGANIZATION_MEMBER_ROLE, ORGANIZATION_MEMBER_STATUS } from 'src/core/types/enums';

export enum SchoolablePayStaffRoles {
  ACCOUNTANT = 'accountant',
  ADMIN = 'admin',
  OWNER = 'owner',
  EMPLOYEE = 'employee',
  BOOK_KEEPER = 'book_keeper',
}

@Injectable()
export class SchoolablePayK12Service {
  constructor(
    private readonly userService: UserService,
    private readonly walletService: WalletService,
    private readonly orgService: OrganizationService,
    private readonly authService: AuthService,
    @Inject(APP_REPOSITORIES.SCHOOLABLEPAY_SCHOOLS)
    private readonly schoolRepo: SchoolablePaySchoolRepository,
    @Inject(APP_REPOSITORIES.USER)
    private readonly userRepository: UserRepository,
    @Inject(APP_REPOSITORIES.SCHOOLABLEPAY_STUDENTS)
    private readonly studentsRepo: SchoolablePayStudentRepository,
    @Inject(forwardRef(() => SchoolablePayService))
    private readonly schoolService: SchoolablePayService,
    @Inject(APP_REPOSITORIES.SCHOOLABLEPAY_TERMS)
    private readonly schoolTermRepo: SchoolablePayTermRepository,
    @Inject(APP_REPOSITORIES.SCHOOLABLEPAY_STAFFS)
    private readonly schoolStaffRepo: SchoolablePayStaffRepository,
    @Inject(APP_REPOSITORIES.SCHOOLABLEPAY_GROUPS)
    private readonly schoolGroupRepo: SchoolablePayGroupsRepository,
    @Inject(APP_REPOSITORIES.SCHOOLABLEPAY_STUDENTS_GROUPS)
    private readonly schoolStudentGroupRepo: SchoolablePayStudentsGroupsRepository,
    @Inject(APP_REPOSITORIES.FAMILY_MEMBER)
    private readonly familyMemberRepo: FamilyMemberRepository,
    private readonly familyService: FamilyService,
    @Inject(APP_REPOSITORIES.SCHOOLABLEPAY_FAMILIES)
    private readonly schoolFamilyRepo: SchoolablePayFamiliesRepository,
    @Inject(APP_REPOSITORIES.SCHOOLABLEPAY_STUDENT_FAMILY)
    private readonly studentFamilyRepo: SchoolablePayStudentFamilyRepository,
    @Inject(APP_REPOSITORIES.SCHOOLABLEPAY_PRODUCTS_DISCOUNT)
    private readonly schoolProductDiscountRepo: SchoolablePayProductDiscountRepository,
    @Inject(APP_REPOSITORIES.INVOICE_TAX_DISCOUNT)
    private readonly taxDiscountRepo: InvoiceTaxDiscountRepository,
    @Inject(APP_REPOSITORIES.SCHOOLABLEPAY_CLASSROOMS)
    private readonly classroomRepo: SchoolablePayClassroomsRepository,
    private readonly productService: ProductService,
    @Inject(APP_REPOSITORIES.SCHOOLABLEPAY_SESSIONS)
    private readonly sessionRepo: SchoolablePaySessionRepository,
    @Inject(forwardRef(() => SchoolablePayFamilyService))
    private readonly schoolFamilyService: SchoolablePayFamilyService,
    private readonly organizationMemberService: OrganizationMemberService,
  ) {}

  async registerK12School(params: SchoolablePayK12RegistrationDto) {
    const findSchool = await this.schoolRepo.findOne({
      where: {
        [Op.or]: {
          email: params.email,
          phoneNumber: params.phoneNumber,
        },
        [Op.and]: {
          schoolType: SchoolTypes.K12,
          isDeleted: false,
        },
      },
    });

    if (findSchool)
      throw new AppInputException(
        'A school with this email address or phone number already exists.',
      );

    let findOwner: any = {};
    let register: any = {};

    if (params.ownerId) {
      findOwner = await this.userService.findById(params.ownerId);
      if (!findOwner)
        throw new AppInputException('Could not proceed. User does not exists.');
    } else {
      findOwner = await this.userRepository.findOne({
        where: {
          [Op.or]: [
            {
              emailAddress: params.email || '',
            },
            {
              phoneNumber: params.phoneNumber
                ? StringUtil.normalizePhoneNumber(params.phoneNumber)
                : '',
            },
          ],
        },
      });
      if (!findOwner) {
        if (params.password) {
          register = await this.authService.signUp({
            emailAddress: params.email,
            phoneNumber: params.phoneNumber,
            password: params.password,
            firstName: params.schoolName,
          });
          findOwner = register.user;
        } else {
          findOwner = await this.userService.createUser({
            emailAddress: params.email,
            phoneNumber: params.phoneNumber,
          });
        }
      }
    }

    const apiKey = generateApiKey({
      method: 'uuidv4',
      dashes: false,
      name: `${params.schoolName} api key`,
    });

    const orgCreated = await this.orgService.createOrganization(
      {
        name: params.schoolName,
        website: '',
      },
      findOwner.id,
    );

    const walletCreated = await this.walletService.createWallet({
      organizationId: orgCreated.id,
      ownerId: findOwner.id,
      accountName: `Schoolable - ${params.schoolName}`,
      currency: 'NGN',
    });

    const schoolCreated = await this.schoolRepo.create({
      schoolName: params.schoolName,
      email: params.email,
      phoneNumber: params.phoneNumber,
      schoolType: SchoolTypes.K12,
      schoolSubType: JSON.stringify(params.schoolType),
      address: params.address,
      ownerId: findOwner.id,
      orgId: orgCreated.id,
      webUrl: params.webUrl,
      walletId: walletCreated.walletId,
      apiKey,
    });

    // create owner as staff
    await this.createStaff(schoolCreated.id, {
      email: params.email,
      phoneNumber: params.phoneNumber,
      role: SchoolablePayStaffRoles.OWNER,
      gender: '',
      surName: '',
      firstName: params.schoolName,
      userId: findOwner.id,
      transferRole:
        SCHOOLABLE_PAY_FUNDS_TRANSFER_ROLE.APPROVER_FUNDS_TRANSFER_ROLE,
    });

    const schoolInfo: any = await this.findById(schoolCreated.id);

    return Object.assign(register, schoolInfo);
  }

  async findById(schoolId: string) {
    const record = await this.schoolService.findById(schoolId);
    if (record.schoolType != SchoolTypes.K12)
      throw new AppInputException('Not a K12 school.');
    record.schoolSubType = JSON.parse(record.schoolSubType);
    return record;
  }

  async findAllTerms(query: SchoolablePayTermQueryDto, schoolId: string) {
    const condition: any = { schoolId };
    if (query.sessionId) condition.sessionId = query.sessionId;
    const terms = await this.schoolTermRepo.findAll({
      where: {
        [Op.and]: condition,
      },
      order: [['termName', 'ASC']],
    });
    if (!terms) return [];

    return terms;
  }

  async findTermById(termId: string) {
    const term = await this.schoolTermRepo.findOne({
      where: {
        id: termId,
      },
    });

    if (!term) throw new AppInputException('School Term does not exists.');

    const response: SchoolablePayTermModel | any = term;

    if (term.schoolId != null) {
      response.school = await this.findById(term.schoolId);
    }

    return response;
  }

  async updateSchoolTerm(
    termId: string,
    schoolId: string,
    params: UpdateSchoolTermSchoolablePayDto,
  ) {
    const school = await this.findById(schoolId);
    const term = await this.schoolTermRepo.findOne({
      where: {
        id: termId,
      },
    });

    if (!term) throw new AppInputException('Term does not exits');

    if (term.schoolId != school.id)
      throw new AppInputException('Term does not belong to this school.');

    if (params.isActive && params.isActive === true) {
      // check session
      const session = await this.schoolService.findSessionById(term.sessionId);
      if (!session.isActive)
        throw new AppInputException('Session for this term is not active.');
      // deactivate active term
      const activeTerm = await this.schoolTermRepo.findOne({
        where: {
          isActive: true,
          schoolId,
        },
      });
      if (activeTerm) {
        await this.schoolTermRepo.update(
          {
            isActive: false,
            isPast: true,
          },
          {
            where: {
              id: activeTerm.id,
            },
          },
        );
      }
    }

    term.termName = params.termName ?? term.termName;
    term.termAlias = params.termAlias ?? term.termAlias;
    term.isActive = params.isActive ?? term.isActive;
    term.isPast = term.isActive ? false : term.isPast;

    await this.schoolTermRepo.update(
      {
        termName: term.termName,
        termAlias: term.termAlias,
        isActive: term.isActive,
        isPast: term.isPast,
      },
      {
        where: {
          id: term.id,
        },
      },
    );

    return term;
  }

  async createSchoolSession(
    params: CreateSchoolSessionSchoolablePayDto,
    schoolId: string,
  ) {
    const sessionCreated = await this.schoolService.createSchoolSession(
      params,
      schoolId,
    );

    const sessionTerms = [
      {
        id: uuidV4(),
        termName: 'First Term',
        sessionId: sessionCreated.id,
        schoolId,
        termAlias: 'Term-1',
      },
      {
        id: uuidV4(),
        termName: 'Second Term',
        sessionId: sessionCreated.id,
        schoolId,
        termAlias: 'Term-2',
      },
      {
        id: uuidV4(),
        termName: 'Third Term',
        sessionId: sessionCreated.id,
        schoolId,
        termAlias: 'Term-3',
      },
    ];

    await this.schoolTermRepo.bulkCreate(sessionTerms);

    return sessionCreated;
  }

  async updateSession(
    params: UpdateSchoolSessionSchoolablePayDto,
    schoolId: string,
    sessionId: string,
  ) {
    const school = await this.findById(schoolId);
    return await this.schoolService.updateSchoolSession(
      sessionId,
      school.id,
      params,
    );
  }

  async findAllSessions(schoolId: string, query: QueryK12SessionDto) {
    const condition: any = { schoolId };
    if (query.active) {
      condition.isActive = false;
      if (query.active.toUpperCase() == 'YES') condition.isActive = true;
    }
    const sessions = await this.sessionRepo.findAll({
      where: condition,
      order: [['sessionName', 'ASC']],
    });
    if (!sessions) return [];

    return await Promise.all(
      sessions.map(async (session) => {
        const terms = await this.schoolTermRepo.findAll({
          where: {
            sessionId: session.id,
          },
        });
        const data: any = session.dataValues;
        data.terms = terms;
        return data;
      }),
    );
  }

  async createStaff(schoolId: string, params: CreateSchoolablePayK12StafDto) {
    const school = await this.findById(schoolId);
    if (school.schoolType != SchoolTypes.K12)
      throw new AppInputException('Must be a K12 school');
    const roleExists = Object.values(SchoolablePayStaffRoles).find(
      (role: string) => role.trim().toUpperCase() == params.role.toUpperCase(),
    );
    if (!roleExists) throw new AppInputException('Staff role does not exists.');
    let findStaff: any = null;
    if (params.userId) {
      findStaff = await this.userService.findById(params.userId);
      if (!findStaff) throw new AppInputException('User does not exists.');
    } else {
      const findCondition: any = [{
        emailAddress: params.email || '',
      }];
      if (params.phoneNumber) {
        findCondition.push({
          phoneNumber: params.phoneNumber
            ? StringUtil.normalizePhoneNumber(params.phoneNumber)
            : '',
        });
      }
      findStaff = await this.userRepository.findOne({
        where: {
          [Op.or]: findCondition,
        },
      });
      if (!findStaff) {
        findStaff = await this.userService.createUser({
          emailAddress: params.email,
          phoneNumber: params.phoneNumber,
        });
      }
    }
    if (findStaff == null) throw new AppInputException('User does not exists.');
    const staffExists = await this.schoolStaffRepo.findOne({
      where: {
        schoolId,
        isDeleted: false,
        userId: findStaff.id,
      },
    });
    if (staffExists)
      throw new AppInputException('Staff exists for this school');
    const response = await this.schoolStaffRepo.create({
      firstName: params.firstName,
      surName: params.surName,
      middleName: params.middleName ?? '',
      email: params.email ?? '',
      phoneNumber: params.phoneNumber ?? '',
      nin: params.nin ?? '',
      dob: params.dob ?? '',
      address: params.address ?? '',
      gender: params.gender,
      schoolId,
      role: params.role.trim().toLowerCase(),
      userId: findStaff.id,
      schoolableEmployeeId: await this.generateEmployeeIdNumber(
        school.schoolType,
      ),
      fundsTransferRole:
        params.transferRole ??
        SCHOOLABLE_PAY_FUNDS_TRANSFER_ROLE.OBSERVER_FUNDS_TRANSFER_ROLE,
    });

    let staffRole = findStaff.id == school.ownerId ? ORGANIZATION_MEMBER_ROLE.OWNER : ORGANIZATION_MEMBER_ROLE.CUSTOMER_SUPPORT;

    if (params.role.trim().toUpperCase() == SchoolablePayStaffRoles.ACCOUNTANT) staffRole = ORGANIZATION_MEMBER_ROLE.ACCOUNTANT;
    if (params.role.trim().toUpperCase() == SchoolablePayStaffRoles.ADMIN) staffRole = ORGANIZATION_MEMBER_ROLE.ADMIN;
    if (params.role.trim().toUpperCase() == SchoolablePayStaffRoles.OWNER) staffRole = ORGANIZATION_MEMBER_ROLE.OWNER;

    await this.organizationMemberService.createNewOrganizationMember({
      userId: findStaff.id,
      organizationId: school.orgId,
      firstName: params.firstName,
      lastName: params.surName,
      email: params.email ?? '',
      status: ORGANIZATION_MEMBER_STATUS.ACTIVE,
      role: staffRole,
    });

    return await this.getStaffById(response.id);
  }

  async deleteStaffById(staffId: string, schoolId: string) {
    const staff = await this.getStaffById(staffId);
    if (staff.schoolId != schoolId)
      throw new AppInputException('Unauthorized access.');
    staff.isDeleted = true;
    await staff.save();
    return staff;
  }

  async getStaffs(schoolId: string) {
    const staffs = await this.schoolStaffRepo.findAll({
      where: {
        schoolId,
        isDeleted: false,
      },
    });
    return staffs;
  }

  async getStaffById(staffId: string) {
    const staff = await this.schoolStaffRepo.findByPk(staffId);
    if (!staff) throw new AppInputException('Staff does not exists');
    return staff;
  }

  async getStaffRoles() {
    return Object.values(SchoolablePayStaffRoles);
  }

  async updateStaff(
    staffId: string,
    params: UpdateSchoolablePayK12StafDto,
    schoolId: string,
  ) {
    const staff = await this.getStaffById(staffId);
    if (staff.schoolId != schoolId)
      throw new AppInputException('Unauthorized access');
    staff.firstName = params.firstName ?? staff.firstName;
    staff.surName = params.surName ?? staff.surName;
    staff.middleName = params.middleName ?? staff.middleName;
    staff.gender = params.gender ?? staff.gender;
    staff.phoneNumber = params.phoneNumber ?? staff.phoneNumber;
    staff.address = params.address ?? staff.address;
    staff.dob = params.dob ?? staff.dob;
    staff.nin = params.nin ?? staff.nin;

    if (params.transferRole) {
      staff.fundsTransferRole = params.transferRole;
    }

    if (params.role) {
      staff.role = params.role;
    }
    // staff.role = params.role
    //   ? JSON.stringify(params.role)
    //   : JSON.stringify(staff.role);
    await staff.save();

    return staff;
  }

  async generateEmployeeIdNumber(schoolType: string) {
    const currentDate = new Date();
    const id =
      'SCB-EMP-' +
      schoolType.replace('-', '') +
      '-' +
      currentDate.getFullYear().toString() +
      '-' +
      Math.random().toString(16).replace(/\./g, '');
    return id.toUpperCase();
  }

  async createSchoolGroup(schoolId: string, params: CreateSchoolablePayGroup) {
    const school = await this.findById(schoolId);
    const groupExists = await this.schoolGroupRepo.findOne({
      where: {
        groupName: params.groupName,
        schoolId: school.id,
        isDeleted: false,
      },
    });
    if (groupExists)
      throw new AppInputException(
        'This school group exists and we cannot proceed with same name.',
      );
    const groupCreated = await this.schoolGroupRepo.create({
      groupName: params.groupName,
      groupDescription: params.groupDescription,
      schoolId,
    });

    return groupCreated;
  }

  async updateSchoolGroup(
    groupId: string,
    params: UpdateSchoolablePayGroup,
    schoolId: string,
  ) {
    const group = await this.getGroupById(groupId);
    if (group.schoolId != schoolId)
      throw new AppInputException('Unauthorized access.');
    group.groupName = params.groupName ?? group.groupName;
    group.groupDescription = params.groupDescription ?? group.groupDescription;
    group.isDeleted = params.archieved ?? group.isDeleted;
    await group.save();
    return group;
  }

  async addStudentToGroup(
    schoolId: string,
    params: AddStudentToSchoolablePayGroup,
  ) {
    const school = await this.findById(schoolId);
    const group = await this.getGroupById(params.groupId);
    const student = await this.studentsRepo.findOne({
      where: {
        id: params.studentId,
        schoolId: school.id,
      },
    });
    if (!student) throw new AppInputException('Student does not exists.');
    if (student.schoolId != group.schoolId)
      throw new AppInputException(
        'Group does not belong to this student school.',
      );
    const studentExists = await await this.schoolStudentGroupRepo.findOne({
      where: {
        groupId: group.id,
        studentId: student.id,
        schoolId: school.id,
      },
    });
    if (studentExists)
      throw new AppInputException('Student already belongs to this group.');
    const studentAdded = await this.schoolStudentGroupRepo.create({
      groupId: group.id,
      studentId: student.id,
      schoolId: school.id,
      groupSnapshot: group,
      studentSnapshot: student,
    });
    return studentAdded;
  }

  async removeStudentFromGroup(
    groupId: string,
    params: RemoveStudentFromSchoolablePayGroup,
    schoolId: string,
  ) {
    const group = await this.getGroupById(groupId);
    if (group.schoolId != schoolId)
      throw new AppInputException('Unauthorized access.');
    const studentGroup = await await this.schoolStudentGroupRepo.findOne({
      where: {
        groupId: group.id,
        studentId: params.studentId,
        schoolId: group.schoolId,
      },
    });
    if (!studentGroup)
      throw new AppInputException('Student does not belong to this group.');
    await this.schoolStudentGroupRepo.destroy({
      where: {
        id: studentGroup.id,
      },
    });
    return studentGroup;
  }

  async getGroupStudents(groupId: string, schoolId: string) {
    const group = await this.getGroupById(groupId);
    if (group.schoolId != schoolId)
      throw new AppInputException('Unauthorized access');
    const students = await this.schoolStudentGroupRepo.findAll({
      where: {
        groupId: group.id,
      },
    });
    return students;
  }

  async getGroupById(groupId: string) {
    const group = await this.schoolGroupRepo.findOne({
      where: {
        id: groupId,
        isDeleted: false,
      },
    });
    if (!group) throw new AppInputException('School group does not exists.');
    await this.findById(group.schoolId); // ensures school is K12
    return group;
  }

  async getGroups(schoolId: string) {
    const school = await this.findById(schoolId);
    const groups = await this.schoolGroupRepo.findAll({
      where: {
        schoolId: school.id,
        isDeleted: false,
      },
    });
    return groups;
  }

  async createK12Student(
    params: CreateSchoolablePayK12StudentDto,
    schoolId: string,
  ) {
    const school = await this.findById(schoolId);
    if (params.schoolReg) {
      const student = await this.studentsRepo.findOne({
        where: {
          schoolRegNumber: params.schoolReg,
          schoolId,
        },
      });
      if (student)
        throw new AppInputException('Student already exists for this school.');
    }

    let familyId = params.familyId ?? '',
      parentId = '';

    if (params.familyId) {
      await this.familyService.getById(familyId);
    }

    const createFamilyWithSurname = async (): Promise<FamilyModel> => {
      const family = await this.schoolFamilyService.createSchoolFamily(
        {
          familyName: `${params.surname} family`,
          familyDescription: 'A K12 school auto generated family',
        },
        schoolId,
      );

      return family;
    };

    if (params.parent) {
      const searchCondition: any = [{ emailAddress: params.parent.email }];
      if (params.parent.phoneNumber)
        searchCondition.push({
          phoneNumber: StringUtil.normalizePhoneNumber(
            params.parent.phoneNumber,
          ),
        });

      let parentUser: any = await this.userRepository.findOne({
        where: {
          [Op.or]: searchCondition,
        },
      });

      if (!parentUser) {
        const payload: any = {
          emailAddress: params.parent.email,
          phoneNumber: params.parent.phoneNumber,
          firstName: params.parent.firstName,
          lastName: params.parent.surname,
        };

        if (params.parent.middleName)
          payload.middleName = params.parent.middleName;
        if (params.parent.gender)
          payload.sex = params.parent.gender.toLowerCase();

        // create user.
        parentUser = await this.userRepository.create(payload);
      }

      if (parentUser) {
        const parentName = `${parentUser.firstName}${
          parentUser.lastName ?? ''
        }`.toUpperCase();
        if (
          parentName !=
          `${params.parent.firstName}${params.parent.surname}`.toUpperCase()
        )
          throw new AppInputException(
            'A Parent with this phone number already exists.',
          );
        parentId = parentUser.id;
        // check family members
        const familyMember = await this.familyMemberRepo.findOne({
          where: {
            userId: parentUser.id,
          },
        });

        if (familyId == '') {
          if (familyMember) {
            familyId = familyMember.familyId;
          } else {
            const family = await createFamilyWithSurname();
            await this.familyService.addFamilyParent(family.id, parentUser.id);
            familyId = family.id;
          }
        }
      }
    }

    const childPayload: any = {
      firstName: params.firstName,
      lastName: params.surname,
      sex: params.gender.toLowerCase(),
    };

    if (params.middleName) childPayload.middleName = params.middleName;

    // create child user
    const user = await this.userRepository.create(childPayload);

    if (familyId == '') {
      const family = await createFamilyWithSurname();
      familyId = family.id;
    }

    // add child to family
    await this.familyService.addFamilyChild(familyId, user.id);

    // add to schoolable family table
    const familyExists = await this.schoolFamilyRepo.findOne({
      where: {
        schoolId,
        familyId,
      },
    });

    if (!familyExists) {
      // create family wallet
      const { accountNumber, nubanAccountNumber, walletId } =
        await this.createFamilyWallet(
          {
            ownerId: school.ownerId,
            accountName: `Schoolable - ${school.schoolName} - Family - ${params.surname}`,
            currency: 'NGN',
            organizationId: school.orgId,
            appId: APP_LABELS.SCHOOLABLEPAY_APP,
          },
        );

      await this.schoolFamilyRepo.create({
        walletId,
        schoolId,
        organizationId: school.orgId,
        familyId,
        walletSnapshot: {
          accountNumber,
          nubanAccountNumber,
        },
      });
    }

    const student = await this.studentsRepo.create({
      userId: user.id,
      schoolId: school.id,
      surname: params.surname,
      firstName: params.firstName,
      middleName: params.middleName,
      gender: params.gender,
      dob: params.dob,
      familyId,
      schoolRegNumber: params.schoolReg ? params.schoolReg.toUpperCase() : '',
      schoolableRegNumber: await this.schoolService.generateRegistrationNumber(
        SchoolTypes.K12,
      ),
      genoType: params.genoType,
      bloodGroup: params.bloodGroup,
    });

    if (student) {
      if (parentId == '') {
        const studentFamily = await this.studentFamilyRepo.findOne({
          where: {
            familyId,
            schoolId: school.id,
          },
        });
        if (studentFamily) parentId = studentFamily.parentId;
      }

      await this.studentFamilyRepo.create({
        familyId,
        parentId,
        schoolId: school.id,
        studentId: student.id,
      });
    }

    return student;
  }

  async getStudentById(studentId: string, schoolId: string) {
    const student = await this.studentsRepo.findOne({
      where: {
        id: studentId,
        isDeleted: false,
        schoolId,
      },
    });

    if (!student) throw new AppInputException('Student does not exists.');

    const studentFamily = await this.studentFamilyRepo.findOne({
      where: {
        schoolId,
        studentId,
      },
    });

    if (!studentFamily)
      throw new AppInputException('Student family does not exists.');

    const family = await this.familyService.getById(studentFamily.familyId);
    const parent =
      studentFamily.parentId != ''
        ? await this.userRepository.findByPk(studentFamily.parentId)
        : {};
    const familyInfo = await this.schoolFamilyRepo.findOne({
      where: {
        familyId: family.id,
      },
    });
    const school = await this.schoolRepo.findByPk(student.schoolId);

    const studentData: any = { ...student.dataValues };
    studentData.familyId = undefined;
    studentData.schoolId = undefined;
    studentData.userId = undefined;
    studentData.walletId = undefined;
    studentData.walletSnapshot = undefined;
    studentData.nin = undefined;
    studentData.bvn = undefined;

    const familyInfoData: any = { ...familyInfo?.dataValues };
    familyInfoData.familyId = undefined;
    familyInfoData.schoolId = undefined;

    const schoolData: any = { ...school?.dataValues };
    schoolData.schoolSubType = JSON.parse(schoolData.schoolSubType);
    schoolData.apiKey = undefined;

    return {
      student: studentData,
      family,
      parent,
      familyInfo: familyInfoData,
      school: schoolData,
    };
  }

  async getStudentByUserId(userID: string, schoolId: string) {
    const student = await this.studentsRepo.findOne({
      where: {
        userId: userID,
        isDeleted: false,
        schoolId,
      },
    });

    if (!student) throw new AppInputException('Student does not exists.');

    return await this.getStudentById(student.id, schoolId);
  }

  async updateK12Student(
    params: UpdateSchoolablePayK12StudentDto,
    studentId: string,
    schoolId: string,
  ) {
    const school = await this.findById(schoolId);
    const student = await this.studentsRepo.findOne({
      where: {
        id: studentId,
        schoolId: school.id,
        isDeleted: false,
      },
    });

    if (!student) throw new AppInputException('Student does not exists');

    await this.studentsRepo.update(
      {
        surname: params.surname ?? student.surname,
        firstName: params.firstName ?? student.firstName,
        middleName: params.middleName ?? student.middleName,
        schoolRegNumber: params.schoolReg ?? student.schoolRegNumber,
        gender: params.gender ?? student.gender,
        dob: params.dob ?? student.dob,
        isArchieved: params.archieved ?? student.isArchieved,
        isGraduated: params.graduated ?? student.isGraduated,
      },
      { where: { id: student.id } },
    );

    const user = await this.userRepository.findByPk(student.userId);

    await this.userRepository.update(
      {
        firstName: params.firstName ?? user?.firstName,
        lastName: params.surname ?? user?.lastName,
      },
      {
        where: {
          id: user?.id,
        },
      },
    );

    // check if archieved
    if (params.archieved) {
      // is this the last child?
      const children = await this.studentsRepo.findAll({
        where: {
          familyId: student.familyId,
          isArchieved: false,
        },
      });
      if (children.length == 0) {
        // archieved family
        await this.schoolFamilyRepo.update(
          {
            isArchieved: true,
          },
          {
            where: { familyId: student.familyId },
          },
        );
      }
    }

    // check if graduated
    if (params.graduated) {
      // is this the last child?
      const children = await this.studentsRepo.findAll({
        where: {
          familyId: student.familyId,
          isGraduated: false,
        },
      });
      if (children.length == 0) {
        // archieved family
        await this.schoolFamilyRepo.update(
          {
            isGraduated: true,
          },
          {
            where: { familyId: student.familyId },
          },
        );
      }
    }

    return await this.getStudentById(studentId, schoolId);
  }

  async groupProducts(groupId: string, schoolId: string) {
    const school = await this.schoolRepo.findByPk(schoolId);
    if (!school) throw new AppInputException('School does not exists.');
    // if (school.schoolType != SchoolTypes.K12) throw new AppInputException('')
    const group = await this.schoolGroupRepo.findOne({
      where: {
        schoolId,
        id: groupId,
        isDeleted: false,
      },
    });
    if (!group)
      throw new AppInputException(
        'School group does not exists or it is deleted.',
      );

    const query = await this.schoolProductDiscountRepo.findAll({
      where: {
        groupId,
        schoolId,
      },
    });

    const response: any = [];

    await Promise.all(
      query.map(async (row) => {
        try {
          const product = await this.productService.getProductById(
            row.productId,
          );
          const term = await this.schoolTermRepo.findByPk(row.termId);
          const data: any = { id: row.id, product, term, discount: {}, group };
          if (row.discountApplied) {
            const discount = await this.taxDiscountRepo.findByPk(
              row.discountId,
            );
            data.discount = discount;
          }
          response.push(data);
          return data;
        } catch (e) {
          console.log(e);
        }
      }),
    );

    return response;
  }

  async classroomProducts(classroomId: string, schoolId: string) {
    const school = await this.schoolRepo.findByPk(schoolId);
    if (!school) throw new AppInputException('School does not exists.');
    // if (school.schoolType != SchoolTypes.K12) throw new AppInputException('')
    const classroom = await this.classroomRepo.findOne({
      where: {
        schoolId,
        id: classroomId,
      },
    });
    if (!classroom)
      throw new AppInputException('School classroom does not exists.');

    const query = await this.schoolProductDiscountRepo.findAll({
      where: {
        classroomId,
        schoolId,
      },
    });
    const response: any = [];
    await Promise.all(
      query.map(async (row) => {
        try {
          const product = await this.productService.getProductById(
            row.productId,
          );
          const term = await this.schoolTermRepo.findByPk(row.termId);
          const data: any = {
            id: row.id,
            product,
            term,
            discount: {},
            classroom,
          };
          if (row.discountApplied) {
            const discount = await this.taxDiscountRepo.findByPk(
              row.discountId,
            );
            data.discount = discount;
          }
          response.push(data);
          return data;
        } catch (e) {
          console.log(e);
        }
      }),
    );

    return response;
  }

  async groupDiscounts(groupId: string, schoolId: string) {
    const school = await this.schoolRepo.findByPk(schoolId);
    if (!school) throw new AppInputException('School does not exists.');
    const group = await this.schoolGroupRepo.findOne({
      where: {
        schoolId,
        id: groupId,
        isDeleted: false,
      },
    });
    if (!group)
      throw new AppInputException(
        'School group does not exists or it is deleted.',
      );

    const query = await this.schoolProductDiscountRepo.findAll({
      where: {
        groupId,
        schoolId,
        discountApplied: true,
      },
    });

    const response: any = [];
    await Promise.all(
      query.map(async (row) => {
        try {
          const discount = await this.taxDiscountRepo.findByPk(row.discountId);
          const term = await this.schoolTermRepo.findByPk(row.termId);
          const data = { id: row.id, term, discount, group };
          response.push(data);
        } catch (e) {
          console.log(e);
        }
      }),
    );

    return response;
  }

  async classroomDiscounts(classroomId: string, schoolId: string) {
    const school = await this.schoolRepo.findByPk(schoolId);
    if (!school) throw new AppInputException('School does not exists.');
    const classroom = await this.classroomRepo.findOne({
      where: {
        schoolId,
        id: classroomId,
      },
    });
    if (!classroom)
      throw new AppInputException('School classroom does not exists.');

    const query = await this.schoolProductDiscountRepo.findAll({
      where: {
        classroomId,
        schoolId,
        discountApplied: true,
      },
      include: [SchoolablePayTermModel],
    });

    const response = await Promise.all(
      query.map(async (row) => {
        const discount = await this.taxDiscountRepo.findByPk(row.discountId);
        const term = await this.schoolTermRepo.findByPk(row.termId);
        return {
          term,
          discount,
          classroom,
        };
      }),
    );

    return response;
  }

  async createFamilyWallet(params: any) {
    return await this.walletService.createNubanOrInternalWalletOnDev(params);
  }
}
