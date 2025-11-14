import { Inject, Injectable } from '@nestjs/common';
import {
  APP_REPOSITORIES,
  EMPLOYEE_APP_BUCKET_NAME,
  EMPLOYEE_APP_STORAGE_PATH,
} from 'src/core/constants';
import { EmployeeAppEmployeeRepository } from 'src/core/database/repositories/employee/employee-app-employee.repo';
import { EmployeeAppEmployerRepository } from 'src/core/database/repositories/employee/employee-app-employer.repo';
import { EmployeeAppRepository } from 'src/core/database/repositories/employee/employee-app.repo';
import { AppInputException } from 'src/core/exceptions';
import { UpdatePayrollAppDto } from './dto/employee-app.admin.dto';
import { SupabaseFileUploadService } from 'src/core/services/supabase-file-upload.service';
import { extname } from 'path';
import { IGetQueries, PaginationService } from 'src/core/utils/pagination';
import EmployeeAppModel from 'src/core/database/models/employee-app.model';
import EmployeeAppEmployeeModel from 'src/core/database/models/employee-app-employee.model';
import { HttpFullQuery } from 'src/core/utils/paginator/query-dto';

@Injectable()
export class EmployeeAppAdminService {
  constructor(
    @Inject(APP_REPOSITORIES.EMPLOYEE_APP)
    private readonly employeeAppRepo: EmployeeAppRepository,
    @Inject(APP_REPOSITORIES.EMPLOYEE_APP_EMPLOYEES)
    private readonly employeeRepo: EmployeeAppEmployeeRepository,
    @Inject(APP_REPOSITORIES.EMPLOYEE_APP_EMPLOYERS)
    private readonly employerRepo: EmployeeAppEmployerRepository,
    private readonly supabaseFileUploadService: SupabaseFileUploadService,
    private readonly appsPaginationService: PaginationService<EmployeeAppModel>,
    private readonly employeePaginationService: PaginationService<EmployeeAppEmployeeModel>,
  ) {}

  async getEmployeeApps(queryFilter: IGetQueries) {
    const response = await this.appsPaginationService.paginate({
      model: EmployeeAppModel,
      pagination: queryFilter,
      where: {
        isDeleted: false,
      },
    });

    return {
      data: response.data,
      page: response.page,
      total: response.total,
      totalRecords: response.totalRecords,
    };
  }

  async getEmployeeAppById(appId: string) {
    const app = await this.employeeAppRepo.findOne({
      where: {
        id: appId,
        isDeleted: false,
      },
    });

    if (!app) throw new AppInputException('Employee app do not exists.');

    return app;
  }

  async getEmployees(appId: string, queryInput: HttpFullQuery) {
    if (queryInput.filterWithJoin) {
      return await this.employeeRepo
        .query({
          filter: {
            appId,
            isDeleted: false,
            ...queryInput.filterWithJoin.filter,
          },
          pageNumber: queryInput.pageNumber,
          pageSize: queryInput.pageSize,
          order: queryInput.order,
        })
        .join(queryInput.filterWithJoin)
        .execute();
    } else {
      return await this.employeeRepo
        .query({
          filter: { appId, isDeleted: false, ...queryInput.filter },
          pageNumber: queryInput.pageNumber,
          pageSize: queryInput.pageSize,
          order: queryInput.order,
        })
        .execute();
    }
  }

  async getEmployee(employeeId: string) {
    const employee = await this.employeeRepo.findOne({
      where: {
        id: employeeId,
        isDeleted: false,
      },
    });

    if (!employee) throw new AppInputException('Employee does not exists.');

    const app = await this.employeeAppRepo.findOne({
      where: {
        id: employee.appId,
      },
    });

    const employer = await this.employerRepo.findOne({
      where: {
        id: employee.employerId,
      },
    });

    return { employee, app, employer };
  }

  async updateEmployeeApp(
    appId: string,
    params: UpdatePayrollAppDto,
    logo?: Express.Multer.File,
  ) {
    const app = await this.getEmployeeAppById(appId);

    if (logo) {
      const { url } = await this.uploadFileToSupabase(logo);
      app.logo = url;
    }

    await this.employeeAppRepo.update(
      {
        appName: params.appName ?? app.appName,
        logo: app.logo,
        description: params.description ?? app.description,
        organizationEmail: params.email ?? app.organizationEmail,
        phoneNumber: params.phone ?? app.phoneNumber,
        address: params.address ?? app.address,
      },
      {
        where: {
          id: app.id,
        },
      },
    );

    return await this.getEmployeeAppById(appId);
  }

  private async uploadFileToSupabase(file: Express.Multer.File) {
    const clientInstance = this.supabaseFileUploadService.getClientInstance();

    const getBucket = await clientInstance.storage.getBucket(
      EMPLOYEE_APP_BUCKET_NAME,
    );
    if (getBucket.data == null) {
      await clientInstance.storage.createBucket(EMPLOYEE_APP_BUCKET_NAME, {
        public: true,
      });
    }
    const fileExtension = extname(file.originalname);
    const response = await this.supabaseFileUploadService.uploadFile({
      bucketName: EMPLOYEE_APP_BUCKET_NAME,
      contentType: file.mimetype,
      fileExtension,
      filePath: file.path,
      storagePath: EMPLOYEE_APP_STORAGE_PATH,
    });
    return { url: response.url };
  }
}
