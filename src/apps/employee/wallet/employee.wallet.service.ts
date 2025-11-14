import { Inject, Injectable } from '@nestjs/common';
import {
  DebitEmployerWalletDto,
  EmployeeAppAggregateWalletBalanceQueryDto,
  EmployeeAppAggregateWalletBalanceQueryResponseDto,
  EmployeeTransferFromWalletDto,
  TransferFromWalletDto,
  TransferToEmployeeWalletDto,
} from '../dto/employee-app.dto';
import { EmployeeAppService } from '../employee.service';
import { APP_REPOSITORIES } from 'src/core/constants';
import { AppException, AppInputException } from 'src/core/exceptions';
import { WalletService } from 'src/domain/wallet/wallet.service';
import { IGetQueries } from 'src/core/utils/pagination';
import { WalletStatus } from 'src/core/types/enums';
import { PayedService } from 'src/domain/wallet/wallet-providers/payed/payed.service';
import { EmployeeAppEmployeeRepository } from 'src/core/database/repositories/employee/employee-app-employee.repo';
import { EmployeeAppEmployerRepository } from 'src/core/database/repositories/employee/employee-app-employer.repo';
import { APP_LABELS } from 'src/core/types/apps';

@Injectable()
export class EmployeeAppWalletService {
  constructor(
    private readonly employeeService: EmployeeAppService,
    private readonly walletService: WalletService,
    private readonly payedService: PayedService,
    @Inject(APP_REPOSITORIES.EMPLOYEE_APP_EMPLOYEES)
    private readonly employeeRepo: EmployeeAppEmployeeRepository,
    @Inject(APP_REPOSITORIES.EMPLOYEE_APP_EMPLOYERS)
    private readonly employerRepo: EmployeeAppEmployerRepository,
  ) {}

  async freezeWallet(employeeId: string) {
    const employee = await this.authorizeEmployeeRequest(employeeId);

    await this.walletService.setAccountStatus({
      accountNumber: employee.walletInformation.accountNumber,
      status: WalletStatus.BLOCKED,
    });

    return employee;
  }

  async unFreezeWallet(employeeId: string) {
    const employee = await this.authorizeEmployeeRequest(employeeId);

    await this.walletService.setAccountStatus({
      accountNumber: employee.walletInformation.accountNumber,
      status: WalletStatus.ACTIVE,
    });

    return employee;
  }

  async employeeWalletToBank(
    employeeId: string,
    params: EmployeeTransferFromWalletDto,
  ) {
    const employee = await this.authorizeEmployeeRequest(employeeId);
    if (!employee.bankName || !employee.accountName || !employee.accountNumber) {
      throw new AppInputException('Employee does not have bank details. Please update your record with bank details.');
    }
    return await this.transferToAccount(
      employee.walletId,
      employee.userId,
      {
        ...params,
        bankName: employee.bankName,
        accountName: employee.accountName,
        accountNumber: employee.accountNumber,
        bankCode: employee.bankCode,
      },
    );
  }

  async employerWalletToBank(
    employerId: string,
    params: TransferFromWalletDto,
  ) {
    const employer = await this.employerRepo.findByPk(employerId);
    if (!employer) throw new AppException('Employer does not exists.');
    return await this.transferToAccount(
      employer.walletId,
      employer.userId,
      params,
    );
  }

  async transferToWallet(
    employerId: string,
    params: TransferToEmployeeWalletDto,
  ) {
    const employer = await this.employerRepo.findOne({
      where: {
        id: employerId,
        isDeleted: false,
      },
    });

    if (!employer) throw new AppInputException('Employer does not exists.');

    const employerWallet = await this.walletService.getUserAccountByWalletId(
      employer.walletId,
    );

    if (Number(employerWallet.balance) < params.amount)
      throw new AppException('Insufficient Employer Balance.');

    const employee = await this.employeeRepo.findOne({
      where: {
        appId: employer.appId,
        id: params.employeeId,
      },
    });

    if (!employee) throw new AppInputException('Employee does not exists.');

    const transfer = await this.walletService.walletToWalletTransfer({
      toAccountNumber: employee.walletInformation.accountNumber,
      fromAccountNumber: employer.walletInformation.accountNumber,
      amount: params.amount,
      clientRef: params.reference,
    });

    return transfer;
  }

  async transactions(employeeId: string, queryFilter: IGetQueries) {
    const employee = await this.authorizeEmployeeRequest(employeeId);

    const transactions = await this.walletService.listWalletTransactions(
      queryFilter,
      { ownerId: employee.userId },
    );

    return transactions;
  }

  async employerTransactions(employerId: string, queryFilter: IGetQueries) {
    const employer = await this.employeeService.getEmployerById(employerId);

    const transactions = await this.walletService.listWalletTransactions(
      queryFilter,
      { ownerId: employer.userId },
    );

    return transactions;
  }

  async getWalletInformation(walletId: string) {
    const isEmployee = await this.employeeRepo.findOne({
      where: {
        walletId,
      },
    });
    if (!isEmployee) throw new AppInputException('Not an employee wallet ID');
    return await this.walletService.getUserAccountByWalletId(walletId);
  }

  async getWalletInformation2(walletId: string) {
    const isEmployer = await this.employerRepo.findOne({
      where: {
        walletId,
      },
    });
    if (!isEmployer) throw new AppInputException('Not an employer wallet ID');
    return await this.walletService.getUserAccountByWalletId(walletId);
  }

  async debitEmployerWallet(params: DebitEmployerWalletDto) {
    const employer = await this.employerRepo.findOne({
      where: {
        walletId: params.walletId,
      },
    });
    if (!employer) throw new AppInputException('Employer does not exists');
    const employerWallet = await this.walletService.getUserAccountByWalletId(
      params.walletId,
    );
    if (Number(employerWallet.balance) < Number(params.amount))
      throw new AppInputException('Insufficient balance.');

    const transfer = await this.payedService.initiateExternalBankTransfer({
      fromWalletAccountNumber: employerWallet.accountNumber,
      toExternalAccountNumber: params.accountNumber,
      memo: params.remark,
      accountName: params.accountName,
      ownerId: employer.userId,
      amount: params.amount,
      bankName: params.bankName,
      bankCode: params.bankCode,
      clientRef: params.reference,
    });

    return transfer;
  }

  async sumWalletBalances(
    params: EmployeeAppAggregateWalletBalanceQueryDto,
  ): Promise<EmployeeAppAggregateWalletBalanceQueryResponseDto> {
    return this.walletService.sumVirtualBalance({
      ...params,
      appId: APP_LABELS.EMPLOYEE_APP,
    });
  }

  private async authorizeEmployeeRequest(employeeId: string) {
    const employee = await this.employeeService.getEmployeeById(employeeId);

    // if (!employee.activated)
    //   throw new AppInputException(
    //     'You are not activated to use this resource.',
    //   );

    return employee;
  }

  private async transferToAccount(
    walletId: string,
    userId: string,
    params: TransferFromWalletDto,
  ) {
    const wallet = await this.walletService.getUserAccountByWalletId(walletId);

    const walletBalance = Number(wallet.balance);

    if (walletBalance < params.amount)
      throw new AppInputException('Insufficient balance.');

    const transfer = await this.payedService.initiateExternalBankTransfer({
      fromWalletAccountNumber: wallet.accountNumber,
      toExternalAccountNumber: params.accountNumber,
      memo: params.remark,
      accountName: params.accountName,
      ownerId: userId,
      amount: params.amount,
      bankName: params.bankName,
      bankCode: params.bankCode,
      clientRef: params.reference ?? '',
    });

    return {
      status: transfer.success,
      reference: params.reference,
      internalRef: transfer.data ? transfer.data.reference : '',
    };
  }
}
