/* eslint-disable @typescript-eslint/no-explicit-any */
import { Inject, Injectable } from '@nestjs/common';
import { UserService } from 'src/domain/user/user.service';
import {
  CreateSchoolablePayTertiaryStudentDto,
  SchoolablePayTertiaryRegistrationDto,
  UpdateSchoolablePayTertiaryStudentDto,
} from './dto/schoolablepay.tertiary.dto';
import { APP_REPOSITORIES } from 'src/core/constants';
import { SchoolablePaySchoolRepository } from 'src/core/database/repositories/schoolable-pay/schoolable-pay-schools.repo';
import { AppInputException } from 'src/core/exceptions';
import { Op } from 'sequelize';
import { generateApiKey } from 'generate-api-key';
import { SchoolablePaySessionRepository } from 'src/core/database/repositories/schoolable-pay/schoolable-pay-sessions.repo';
import {
  SchoolablePayClassroomQueryDto,
  SchoolablePaySessionQueryDto,
  SchoolablePaySubClassroomQueryDto,
} from './dto/schoolablepay.query.dto';
import {
  CreateSchoolClassroomSchoolablePayDto,
  CreateSchoolCourseDto,
  CreateSchoolSessionSchoolablePayDto,
  EnrollStudentToCourseDto,
  SchoolablePayStudentClassroomDto,
  UpdateSchoolClassroomSchoolablePayDto,
  UpdateSchoolCourseDto,
  UpdateSchoolSessionSchoolablePayDto,
} from './dto/schoolablepay.shared.dto';
import { SchoolablePayClassroomsRepository } from 'src/core/database/repositories/schoolable-pay/schoolable-pay-classrooms.repo';
import SchoolablePaySessionModel from 'src/core/database/models/schoolablepay-sessions.model';
import SchoolablePayClassroomsModel from 'src/core/database/models/schoolablepay-classrooms.model';
import { SchoolablePayStudentRepository } from 'src/core/database/repositories/schoolable-pay/schoolable-pay-students.repo';
import { UserRepository } from 'src/core/database/repositories/user.repo';
import { StringUtil } from 'src/core/utils/string-util';
import { WalletService } from 'src/domain/wallet/wallet.service';
import { SchoolablePayCourseRepository } from 'src/core/database/repositories/schoolable-pay/schoolable-pay-courses.repo';
import { SchoolablePayEnrolledCourseRepository } from 'src/core/database/repositories/schoolable-pay/schoolable-pay-enrolled-courses.repo';
import { OrganizationService } from 'src/domain/organization/organization.service';
import { SchoolablePayStaffRoles } from './k12/schoolablepay-k12.service';
import { SchoolablePayStaffRepository } from 'src/core/database/repositories/schoolable-pay/schoolable-pay-staffs.repo';
import { SCHOOLABLE_PAY_FUNDS_TRANSFER_ROLE } from 'src/core/types/enums/schoolablepay.app.enum';
import { AuthService } from 'src/domain/auth/auth.service';
import { SchoolablePayClassroomStudentsRepository } from 'src/core/database/repositories/schoolable-pay/schoolable-pay-classroom-students.repo';
import { PaginatedResponseWithJoins } from 'src/core/types/types';
import SchoolablePayClassroomStudentsModel from 'src/core/database/models/schoolablepay-classroom-students.model';
import { HttpFullQuery, HttpResourceQuery } from 'src/core/utils/paginator/query-dto';
import { WalletRepository } from 'src/core/database/repositories/wallet.repo';
import { WalletTransactionService } from 'src/domain/wallet/wallet-transaction/wallet-transaction.service';
import { SchoolablePayFamiliesRepository } from 'src/core/database/repositories/schoolable-pay/schoolable-pay-families.repo';

export enum SchoolTypes {
  K12 = 'K-12',
  TERTIARY = 'TERTIARY',
}

export enum SCHOOL_TRANSACTIONS_TYPES {
  BUSINESS = 'business',
  FAMILY = 'family',
  PAYROLL = 'payroll',
}

@Injectable()
export class SchoolablePayService {
  constructor(
    private readonly userService: UserService,
    private readonly walletService: WalletService,
    private readonly orgService: OrganizationService,
    private readonly authService: AuthService,
    @Inject(APP_REPOSITORIES.SCHOOLABLEPAY_SCHOOLS)
    private readonly schoolRepo: SchoolablePaySchoolRepository,
    @Inject(APP_REPOSITORIES.SCHOOLABLEPAY_SESSIONS)
    private readonly sessionRepo: SchoolablePaySessionRepository,
    @Inject(APP_REPOSITORIES.SCHOOLABLEPAY_CLASSROOMS)
    private readonly classroomRepo: SchoolablePayClassroomsRepository,
    @Inject(APP_REPOSITORIES.SCHOOLABLEPAY_STUDENTS)
    private readonly studentsRepo: SchoolablePayStudentRepository,
    @Inject(APP_REPOSITORIES.USER)
    private readonly userRepository: UserRepository,
    @Inject(APP_REPOSITORIES.SCHOOLABLEPAY_COURSES)
    private readonly courseRepo: SchoolablePayCourseRepository,
    @Inject(APP_REPOSITORIES.SCHOOLABLEPAY_ENROLLED_COURSES)
    private readonly enrolledCourseRepo: SchoolablePayEnrolledCourseRepository,
    @Inject(APP_REPOSITORIES.SCHOOLABLEPAY_STAFFS)
    private readonly schoolStaffRepo: SchoolablePayStaffRepository,
    @Inject(APP_REPOSITORIES.SCHOOLABLEPAY_CLASSROOM_STUDENTS)
    private readonly classroomStudentsRepo: SchoolablePayClassroomStudentsRepository,
    @Inject(APP_REPOSITORIES.WALLET)
    private readonly walletRepo: WalletRepository,
    private readonly walletTransactionService: WalletTransactionService,
    @Inject(APP_REPOSITORIES.SCHOOLABLEPAY_FAMILIES)
    private readonly schoolFamilyRepo: SchoolablePayFamiliesRepository,
  ) {}

  async registerTertiarySchool(params: SchoolablePayTertiaryRegistrationDto) {
    const findSchool = await this.schoolRepo.findOne({
      where: {
        [Op.or]: {
          email: params.email,
          phoneNumber: params.phoneNumber,
        },
        [Op.and]: {
          schoolType: SchoolTypes.TERTIARY,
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

    // const walletCreated = await this.walletService.createWallet({
    //   organizationId: orgCreated.id,
    //   ownerId: findOwner.id,
    //   accountName: `Schoolable - ${params.schoolName}`,
    //   currency: 'NGN',
    // });

    const schoolCreated = await this.schoolRepo.create({
      schoolName: params.schoolName,
      email: params.email,
      phoneNumber: params.phoneNumber,
      schoolType: SchoolTypes.TERTIARY,
      schoolSubType: params.schoolType,
      address: params.address,
      ownerId: findOwner.id,
      orgId: orgCreated.id,
      webUrl: params.webUrl,
      walletId: '14c59583-b95b-4a0b-be79-6411d6962814', // walletCreated.walletId,
      apiKey,
    });

    // create owner as staff
    await this.schoolStaffRepo.create({
      firstName: params.schoolName,
      surName: '',
      middleName: '',
      email: params.email,
      phoneNumber: params.phoneNumber,
      gender: '',
      schoolId: schoolCreated.id,
      role: SchoolablePayStaffRoles.OWNER,
      userId: findOwner.id,
      schoolableEmployeeId: await this.generateEmployeeIdNumber(
        SchoolTypes.TERTIARY,
      ),
      fundsTransferRole:
        SCHOOLABLE_PAY_FUNDS_TRANSFER_ROLE.APPROVER_FUNDS_TRANSFER_ROLE,
    });

    const schoolInfo: any = await this.findById(schoolCreated.id);

    return Object.assign(register, schoolInfo);
  }

  async findById(schoolId: string) {
    const school = await this.schoolRepo.findOne({
      where: {
        id: schoolId,
        isDeleted: false,
      },
    });

    if (!school) throw new AppInputException("School doesn't exists.");

    const user = await this.userService.findById(school.ownerId);

    const record = Object.assign(
      { ...school.dataValues },
      {
        owner: user,
      },
    );

    return record;
  }

  async findAllSessions(query: SchoolablePaySessionQueryDto) {
    const condition: any = { schoolId: null };
    if (query.schoolId) condition.schoolId = query.schoolId;
    const sessions = await this.sessionRepo.findAll({
      where: {
        [Op.or]: condition,
      },
      order: [['sessionName', 'ASC']],
    });
    if (!sessions) return [];

    return sessions;
  }

  async createSchoolSession(
    params: CreateSchoolSessionSchoolablePayDto,
    schoolId: string,
  ) {
    const school = await this.findById(schoolId);
    const sessionExists = await this.sessionRepo.findOne({
      where: {
        sessionName: params.sessionName,
        schoolId,
      },
    });
    if (sessionExists)
      throw new AppInputException('Session exists for this school.');

    const sessionCreated = await this.sessionRepo.create({
      sessionName: params.sessionName,
      schoolId: school.id,
      sessionAlais: params.sessionAlias ?? '',
    });

    return sessionCreated;
  }

  async updateSchoolSession(
    sessionId: string,
    schoolId: string,
    params: UpdateSchoolSessionSchoolablePayDto,
  ) {
    const school = await this.findById(schoolId);
    const session = await this.sessionRepo.findOne({
      where: {
        id: sessionId,
      },
    });

    if (!session) throw new AppInputException('Session does not exits');

    const deactivateActiveSession = async () => {
      if (params.isActive && params.isActive === true) {
        const isActiveSession = await this.sessionRepo.findOne({
          where: {
            isActive: true,
            schoolId: school.id,
          },
        });
        if (isActiveSession) {
          await this.sessionRepo.update(
            {
              isActive: false,
              isPast: true,
            },
            {
              where: {
                id: isActiveSession.id,
              },
            },
          );
        }
      }
    };

    await deactivateActiveSession();

    if (session.schoolId != school.id && session.schoolId == null) {
      // recreate for this school
      const sessionCreated = await this.sessionRepo.create({
        sessionName: params.sessionName ?? session.sessionName,
        sessionAlias: params.sessionAlias ?? session.sessionAlias,
        schoolId: school.id,
        isActive: params.isActive ?? false,
      });
      return sessionCreated;
    } else {
      session.sessionName = params.sessionName ?? session.sessionName;
      session.sessionAlias = params.sessionAlias ?? session.sessionAlias;
      session.isActive = params.isActive ?? session.isActive;

      await this.sessionRepo.update(
        {
          sessionName: session.sessionName,
          sessionAlias: session.sessionAlias,
          isActive: session.isActive,
        },
        {
          where: {
            id: session.id,
          },
        },
      );
      return session;
    }
  }

  async findSessionById(sessionId: string) {
    const session = await this.sessionRepo.findOne({
      where: {
        id: sessionId,
      },
    });

    if (!session)
      throw new AppInputException('School Session does not exists.');

    const response: SchoolablePaySessionModel | any = session;

    if (session.schoolId != null) {
      response.school = await this.findById(session.schoolId);
    }

    return response;
  }

  async createSchoolClassroom(
    params: CreateSchoolClassroomSchoolablePayDto,
    schoolId: string,
  ) {
    const school = await this.findById(schoolId);
    const session = await this.findSessionById(params.sessionId);
    if (session.schoolId != school.id) {
      if (session.schoolId != null)
        throw new AppInputException(
          'This school session does not belong to your school.',
        );

      const sessionUpdated: any = await this.updateSchoolSession(
        params.sessionId,
        school.id,
        {},
      );

      params.sessionId = sessionUpdated.id;
    }
    const classroomExists = await this.classroomRepo.findOne({
      where: {
        classroomName: params.classroomName,
        sessionId: params.sessionId,
        schoolId,
        isParent: true,
      },
    });

    if (classroomExists)
      throw new AppInputException('Classroom already exists for this session');

    if (params.parentClassroomId) {
      const parentClassroom = await this.classroomRepo.findOne({
        where: {
          id: params.parentClassroomId,
          schoolId,
        },
      });
      if (!parentClassroom)
        throw new AppInputException('Parent classroom does not exists');
      if (!parentClassroom.isParent) {
        parentClassroom.isParent = true;
        await parentClassroom.save();
      }
    }

    const classroom = await this.classroomRepo.create({
      sessionId: params.sessionId,
      schoolId,
      classroomName: params.classroomName,
      description: params.description ?? '',
      parentId: params.parentClassroomId ?? null,
    });

    return classroom;
  }

  async updateSchoolClassroom(
    classroomId: string,
    params: UpdateSchoolClassroomSchoolablePayDto,
    schoolId: string,
  ) {
    const isChanged = { session: false, classroomName: false };
    const classroom = await this.classroomRepo.findOne({
      where: {
        id: classroomId,
      },
    });
    if (!classroom) throw new AppInputException('Classroom does not exists.');
    if (schoolId != classroom.schoolId)
      throw new AppInputException('Classroom does not belong to this school');

    if (params.sessionId && classroom.sessionId != params.sessionId) {
      isChanged.session = true;
      const session = await this.findSessionById(params.sessionId);
      if (session.schoolId != classroom.schoolId) {
        if (session.schoolId != null)
          throw new AppInputException(
            'This school session does not belong to your school.',
          );

        const sessionUpdated = await this.updateSchoolSession(
          params.sessionId,
          classroom.schoolId,
          {},
        );

        params.sessionId = sessionUpdated.id;
      }
    }

    if (params.classroomName && params.classroomName != classroom.classroomName)
      isChanged.classroomName = true;

    if (isChanged.classroomName || isChanged.session) {
      if (isChanged.classroomName) {
        if (classroom.isParent) {
          const classroomExists = await this.classroomRepo.findOne({
            where: {
              classroomName: params.classroomName ?? classroom.classroomName,
              sessionId: params.sessionId ?? classroom.sessionId,
              schoolId: schoolId,
            },
          });

          if (classroomExists)
            throw new AppInputException(
              'Classroom name already exists for this session',
            );
        }
      }
    }

    if (params.setParent != null) {
      // TODO: check if classroom has students.
    }

    if (params.setParentId) {
      if (params.setParentId == classroom.id)
        throw new AppInputException(
          'Parent ID cannot be the same for this classroom.',
        );

      const parentClassroom = await this.classroomRepo.findOne({
        where: {
          id: params.setParentId,
          schoolId: classroom.schoolId,
        },
      });
      if (!parentClassroom)
        throw new AppInputException(
          'Parent Classroom does not exists for this school.',
        );
    }

    await this.classroomRepo.update(
      {
        classroomName: params.classroomName ?? classroom.classroomName,
        description: params.description ?? classroom.description,
        sessionId: params.sessionId ?? classroom.sessionId,
        isArchieved: params.isArchieved ?? classroom.isArchieved,
        parentId: params.setParentId ?? classroom.parentId,
        isParent: params.setParent ?? classroom.isParent,
      },
      {
        where: {
          id: classroom.id,
        },
      },
    );

    return await this.findClassroomById(classroom.id, schoolId);
  }

  async findClassroomById(classroomId: string, schoolId: string) {
    const classroom = await this.classroomRepo.findOne({
      where: {
        id: classroomId,
        schoolId,
      },
    });
    if (!classroom) throw new AppInputException('Classroom does not exists');

    const response: SchoolablePayClassroomsModel | any = {
      ...classroom.dataValues,
    };

    response.school = await this.findById(classroom.schoolId);
    response.session = await this.findSessionById(classroom.sessionId);

    if (classroom.parentId != null) {
      const parentClassroom = await this.classroomRepo.findOne({
        where: {
          id: classroom.parentId,
        },
      });
      response.parentClassroom = {
        id: classroom.parentId,
        classroomName: parentClassroom?.classroomName,
        description: parentClassroom?.description,
      };
    }

    return response;
  }

  async findAllClassrooms(
    query: SchoolablePayClassroomQueryDto,
    schoolId: string,
  ) {
    const condition: any = { schoolId, parentId: null };
    if (query.archieved != null)
      condition.isArchieved =
        query.archieved.toLocaleLowerCase() == 'yes' ? true : false;
    if (query.sessionId) condition.sessionId = query.sessionId;

    let sessionCache: any = {};

    const classrooms: any = await this.classroomRepo.findAll({
      where: condition,
    });

    const response = await Promise.all(
      classrooms.map(async (classroom: any) => {
        let session = null;
        if (sessionCache[classroom.sessionId]) {
          session = sessionCache[classroom.sessionId];
        } else {
          session = await this.sessionRepo.findOne({
            where: {
              id: classroom.sessionId,
            },
          });
          sessionCache[classroom.sessionId] = session;
        }
        const classroomData: any = classroom.dataValues;
        classroomData.subClassrooms = await this.findAllSubClassrooms(
          {
            classroomId: classroom.id,
            sessionId: session.id,
            archieved: 'no',
          },
          schoolId,
        );
        const analysis = await this.fetchClassroomAnalytics(classroom.id);
        return { ...classroomData, session, analysis };
      }),
    );

    sessionCache = undefined;

    return response;
  }

  async findAllSubClassrooms(
    query: SchoolablePaySubClassroomQueryDto,
    schoolId: string,
  ) {
    const classroom = await this.classroomRepo.findOne({
      where: {
        id: query.classroomId,
        schoolId,
      },
    });
    if (!classroom)
      throw new AppInputException('Parent classroom does not exists.');
    const condition: any = { schoolId, parentId: query.classroomId };
    if (query.archieved != null)
      condition.isArchieved =
        query.archieved.toLocaleLowerCase() == 'yes' ? true : false;
    if (query.sessionId) condition.sessionId = query.sessionId;

    let sessionCache: any = {};

    const classrooms: any = await this.classroomRepo.findAll({
      where: condition,
    });

    const response = await Promise.all(
      classrooms.map(async (classroom: any) => {
        let session = null;
        if (sessionCache[classroom.sessionId]) {
          session = sessionCache[classroom.sessionId];
        } else {
          session = await this.sessionRepo.findOne({
            where: {
              id: classroom.sessionId,
            },
          });
          sessionCache[classroom.sessionId] = session;
        }
        const analysis = await this.fetchClassroomAnalytics(classroom.id);
        return { ...classroom.dataValues, session, analysis };
      }),
    );

    sessionCache = undefined;

    return response;
  }

  async fetchClassroomAnalytics(classroomId: string) {
    const response = { students: 0, products: 0, discounts: 0 };
    const [students] = await this.studentsRepo.sequelizeInstance.query(
      `SELECT id FROM schoolable_pay_classroom_students WHERE classroom_id = '${classroomId}'`,
    );
    response.students = students.length;

    const [products] = await this.studentsRepo.sequelizeInstance.query(
      `SELECT id FROM schoolable_pay_products_discount WHERE classroom_id = '${classroomId}' AND type = 'classroom' AND product_id != null`,
    );
    response.products = products.length;

    const [discounts] = await this.studentsRepo.sequelizeInstance.query(
      `SELECT id FROM schoolable_pay_classroom_discounts WHERE classroom_id = '${classroomId}'`,
    );
    response.discounts = discounts.length;
    return response;
  }

  async createTertiaryStudent(
    params: CreateSchoolablePayTertiaryStudentDto,
    schoolId: string,
  ) {
    let user: any = await this.userRepository.findOne({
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

    const school = await this.findById(schoolId);

    if (!school) throw new AppInputException('School does not exists.');

    if (school.schoolType != SchoolTypes.TERTIARY)
      throw new AppInputException(
        'School must be a TERTIARY Institution to use this endpoint.',
      );

    const studentExists = await this.studentsRepo.findOne({
      where: {
        [Op.or]: [
          {
            email: params.email,
          },
          {
            phoneNumber: params.phoneNumber,
          },
        ],
        [Op.and]: [
          {
            schoolId: school.id,
          },
          {
            isDeleted: false,
          },
        ],
      },
    });

    if (studentExists)
      throw new AppInputException(
        'A student with this email or phone number already exists for this school',
      );

    if (!user) {
      user = await this.userService.createUser({
        firstName: params.firstName,
        lastName: params.surname,
        emailAddress: params.email,
        phoneNumber: params.phoneNumber,
      });
    }

    const { accountNumber, ledgerAccountNumber, walletId } =
      await this.walletService.createWallet(
        {
          ownerId: user.id,
          accountName: `Schoolable - ${school.schoolName} - ${params.firstName} ${params.surname}`,
          currency: 'NGN',
          organizationId: '',
        },
        true,
      );

    const student = await this.studentsRepo.create({
      userId: user.id,
      schoolId: school.id,
      surname: params.surname,
      firstName: params.firstName,
      middleName: params.middleName,
      email: params.email,
      phoneNumber: params.phoneNumber,
      bvn: params.bvn ?? '',
      nin: params.nin,
      gender: params.gender,
      dob: params.dob,
      address: params.address ?? '',
      schoolRegNumber: params.schoolReg ? params.schoolReg.toUpperCase() : '',
      schoolableRegNumber: await this.generateRegistrationNumber(
        SchoolTypes.TERTIARY,
      ),
      walletId,
      walletSnapshot: {
        accountNumber,
        ledgerAccountNumber,
      },
    });

    return student;
  }

  async generateRegistrationNumber(schoolType: string) {
    const currentDate = new Date();
    const reg =
      'SCB-' +
      schoolType.replace('-', '') +
      '-' +
      currentDate.getFullYear().toString() +
      '-' +
      Math.random().toString(16).replace(/\./g, '');
    return reg.toUpperCase();
  }

  async updateTertiaryStudent(
    params: UpdateSchoolablePayTertiaryStudentDto,
    studentId: string,
    schoolId: string,
  ) {
    const student = await this.studentsRepo.findOne({
      where: {
        id: studentId,
        schoolId,
        isDeleted: false,
      },
    });

    if (!student) throw new AppInputException('Student does not exists');

    await this.studentsRepo.update(
      {
        surname: params.surname ?? student.surname,
        firstName: params.firstName ?? student.firstName,
        middleName: params.middleName ?? student.middleName,
        bvn: params.bvn ?? student.bvn,
        nin: params.nin ?? student.nin,
        gender: params.gender ?? student.gender,
        dob: params.dob ?? student.dob,
        address: params.address ?? student.address,
        isArchieved: params.archieved ?? student.isArchieved,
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

    return await this.getTertiaryStudentById(studentId);
  }

  async getTertiaryStudentById(studentId: string) {
    const student = await this.studentsRepo.findOne({
      where: {
        id: studentId,
        isDeleted: false,
      },
    });

    if (!student) throw new AppInputException('Student does not exists.');

    return student;
  }

  async createTertiaryCourse(params: CreateSchoolCourseDto, schoolId: string) {
    const school = await this.findById(schoolId);
    if (school.schoolType != SchoolTypes.TERTIARY)
      throw new AppInputException('School must be a Tertiary institution.');
    const courseExists = await this.courseRepo.findOne({
      where: {
        courseCode: params.code,
        schoolId,
        isDeleted: false,
      },
    });
    if (courseExists)
      throw new AppInputException('Course code exists for this school.');
    const course = await this.courseRepo.create({
      courseName: params.name,
      courseCode: params.code,
      courseDescription: params.description,
      schoolId,
    });
    return course;
  }

  async enrollStudentToCourse(
    params: EnrollStudentToCourseDto,
    schoolId: string,
  ) {
    const course = await this.courseRepo.findOne({
      where: {
        schoolId,
        id: params.courseId,
        isDeleted: false,
      },
    });
    if (!course)
      throw new AppInputException('Course does not exists or deleted.');
    const student = await this.studentsRepo.findOne({
      where: {
        schoolId,
        id: params.studentId,
        isDeleted: false,
      },
    });
    if (!student) throw new AppInputException('Student does not exists.');
    const enroll = await this.enrolledCourseRepo.create({
      courseId: params.courseId,
      studentId: params.studentId,
      schoolId,
    });
    return {
      ...enroll.dataValues,
      course,
      student,
    };
  }

  async getCourses(schoolId: string) {
    const courses = await this.courseRepo.findAll({
      where: {
        schoolId,
        isDeleted: false,
        isArchieved: false,
      },
    });
    return courses;
  }

  async getStudents(schoolId: string) {
    const students = await this.studentsRepo.findAll({
      where: {
        schoolId,
        isDeleted: false,
        isArchieved: false,
      },
    });
    return students;
  }

  async listClassroomStudents(params: {
    queryInput: HttpFullQuery;
  }): Promise<PaginatedResponseWithJoins<SchoolablePayClassroomStudentsModel>> {
    if (params.queryInput.filterWithJoin) {
      const filter: Record<string, any> = {
        filter: params.queryInput.filterWithJoin.filter,
        pageNumber: params.queryInput.pageNumber,
        pageSize: params.queryInput.pageSize,
        order: params.queryInput.order,
      };
      return await this.classroomStudentsRepo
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
      return await this.classroomStudentsRepo.query(filter).execute();
    }
  }

  async getCourseById(courseId: string) {
    const course = await this.courseRepo.findOne({
      where: {
        id: courseId,
        isDeleted: false,
      },
    });
    if (!course) throw new AppInputException('Course does not exists.');
    const school = await this.findById(course.schoolId);
    const enrolledStudents = await this.enrolledCourseRepo.findAndCountAll({
      where: {
        courseId,
        schoolId: course.schoolId,
        isDeleted: false,
      },
    });

    return {
      ...course.dataValues,
      school,
      enrolled: enrolledStudents.count,
    };
  }

  async updateCourse(
    courseId: string,
    schoolId: string,
    params: UpdateSchoolCourseDto,
  ) {
    const course = await this.courseRepo.findOne({
      where: {
        id: courseId,
        schoolId,
        isDeleted: false,
      },
    });
    if (!course)
      throw new AppInputException('Course does not exists for this school.');
    await this.courseRepo.update(
      {
        courseName: params.name ?? course.courseName,
        courseCode: params.code ? params.code.toUpperCase() : course.courseCode,
        courseDescription: params.description ?? course.courseDescription,
        isArchieved: params.archieved ?? course.isArchieved,
      },
      {
        where: {
          id: courseId,
        },
      },
    );

    return await this.getCourseById(courseId);
  }

  async removeCourse(courseId: string, schoolId: string) {
    const course = await this.courseRepo.findOne({
      where: {
        id: courseId,
        schoolId,
      },
    });
    if (!course) throw new AppInputException('Course does not exists.');
    await this.courseRepo.update(
      {
        isDeleted: true,
      },
      {
        where: {
          id: courseId,
        },
      },
    );
    return await this.getCourseById(courseId);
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

  async addStudentToClassroom(
    params: SchoolablePayStudentClassroomDto,
    schoolId: string,
  ) {
    const student = await this.studentsRepo.findOne({
      where: {
        schoolId,
        id: params.studentId,
      },
    });
    if (!student) throw new AppInputException('Student does not exists.');
    const classroom = await this.classroomRepo.findOne({
      where: {
        schoolId,
        id: params.classroomId,
      },
    });
    if (!classroom) throw new AppInputException('Classroom does not exists.');
    // check student
    let classroomStudent = await this.classroomStudentsRepo.findOne({
      where: {
        schoolId,
        classroomId: params.classroomId,
        studentId: params.studentId,
      },
    });
    if (!classroomStudent) {
      classroomStudent = await this.classroomStudentsRepo.create({
        schoolId,
        classroomId: params.classroomId,
        studentId: params.studentId,
        classroomSnapshot: classroom,
        studentSnapshot: student,
      });
    }

    return classroomStudent;
  }

  async removeStudentFromClassroom(
    params: SchoolablePayStudentClassroomDto,
    schoolId: string,
  ) {
    const classroomStudent = await this.classroomStudentsRepo.findOne({
      where: {
        schoolId,
        classroomId: params.classroomId,
        studentId: params.studentId,
      },
    });
    if (!classroomStudent)
      throw new AppInputException('Student does not belong to this classroom');
    await this.classroomStudentsRepo.sequelizeInstance.query(
      `DELETE FROM schoolable_pay_classroom_students WHERE id = '${classroomStudent.id}'`,
    );
    return classroomStudent;
  }

  async getSchoolTransactions(params: {
    queryInput: HttpFullQuery;
    tag: string;
  },
  schoolId: string,) {
    const school = await this.schoolRepo.findByPk(schoolId);
    if (!school) throw new AppInputException('School does not exists');
    const condition: any = {};
    const defaultResponse = {list: [], vector: 0, total: 0};

    switch(params.tag.toLowerCase()) {

      case SCHOOL_TRANSACTIONS_TYPES.FAMILY: {
        const schoolFamily = await this.schoolFamilyRepo.findAll({
          where: {
            schoolId,
          },
        });
        if (schoolFamily.length == 0) return defaultResponse;
        const accountNumbers = schoolFamily.map((family)=>{
          return family.walletSnapshot.accountNumber;
        });
        condition['$or'] = [
          {
            toAccountNumber: {
              $in: accountNumbers,
            }
          },
          {
            fromAccountNumber: {
              $in: accountNumbers,
            }
          }
        ];
        break;
      }

      case SCHOOL_TRANSACTIONS_TYPES.PAYROLL: {
        const staffs = await this.schoolStaffRepo.findAll({
          where: {
            schoolId,
          },
        });
        if (!staffs) return defaultResponse;
        // const accountNumbers = await staffs.map((staff)=>{
        //   // return staff.
        // });
        break;
      }
        
      case SCHOOL_TRANSACTIONS_TYPES.BUSINESS: {
        // get business wallet transactions
        const wallet = await this.walletRepo.findByPk(school.walletId);
        if (!wallet) throw new AppInputException('School wallet does not exists.');
        condition['$or'] = [
          {toAccountNumber: wallet?.accountNumber},
          {fromAccountNumber: wallet?.accountNumber},
        ];
        break;
      } 
    }
    const mergedInput = HttpResourceQuery.mergeQueryFilter(params.queryInput, condition);

    params.queryInput = mergedInput;

    const transactions =
      await this.walletTransactionService.listWalletTransactions({
        queryInput: params.queryInput,
      }); 

    return transactions;
  }
}
