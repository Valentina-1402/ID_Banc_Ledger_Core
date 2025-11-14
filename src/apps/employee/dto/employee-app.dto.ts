/* eslint-disable @typescript-eslint/no-explicit-any */
import { ApiProperty } from '@nestjs/swagger';
import {
  IsEmail,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  MinLength,
} from 'class-validator';

export class RegisterPayrollAppDto {
  @IsString()
  @IsNotEmpty()
  @ApiProperty({ required: true, type: String, example: 'FlutterWave Inc' })
  appName: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({ required: true, type: String })
  description: string;

  @IsEmail()
  @IsNotEmpty()
  @ApiProperty({ required: true, type: String, example: 'hello@email.com' })
  email: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({ required: true, type: String, example: '09011221122' })
  phone: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({
    required: true,
    type: String,
    example: 'house 10 alien street kolawole',
  })
  address: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({ required: true, type: String })
  companySize: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({ required: true, type: String })
  website: string;

  @IsString()
  @IsOptional()
  @ApiProperty({
    required: false,
    type: String,
    example: 'http://webhook.app.com',
  })
  webHookUrl!: string;

  @IsString()
  @IsOptional()
  @ApiProperty({
    required: false,
    type: String,
    example: '3uy33jh383883',
    description: 'Your webhook secret key.',
  })
  webHookSecretKey!: string;
}

export class UpdatePayrollAppDto {
  @IsString()
  @IsOptional()
  @ApiProperty({ required: false, type: String, example: 'FlutterWave Inc' })
  appName?: string;

  @IsString()
  @IsOptional()
  @ApiProperty({ required: false, type: String })
  description?: string;

  @IsEmail()
  @IsOptional()
  @ApiProperty({ required: false, type: String, example: 'hello@email.com' })
  email?: string;

  @IsString()
  @IsOptional()
  @ApiProperty({ required: false, type: String, example: '09011221122' })
  phone?: string;

  @IsString()
  @IsOptional()
  @ApiProperty({
    required: false,
    type: String,
    example: 'house 10 alien street kolawole',
  })
  address?: string;

  @IsString()
  @IsOptional()
  @ApiProperty({
    required: false,
    type: String,
    example: 'http://webhook.app.com',
  })
  webHookUrl?: string;
}

export class RegisterEmployerDto {
  @IsString()
  @IsNotEmpty()
  @ApiProperty({ required: true, type: String, example: 'Mack' })
  fullName: string;

  @IsEmail()
  @IsNotEmpty()
  @ApiProperty({ required: true, type: String })
  email: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({ required: true, type: String })
  phone: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({
    required: true,
    type: String,
    example: 'House 10 alien street kolawol',
  })
  address: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({ required: true, type: String, example: 'Abuja' })
  state: string;
}

export class UpdateEmployerDto {
  @IsString()
  @IsOptional()
  @ApiProperty({ required: false, type: String, example: 'Mack' })
  fullName?: string;

  @IsString()
  @IsOptional()
  @ApiProperty({
    required: false,
    type: String,
    example: 'House 10 alien street kolawol',
  })
  address?: string;

  @IsString()
  @IsOptional()
  @ApiProperty({ required: false, type: String, example: 'Abuja' })
  state?: string;
}

export class RegisterEmployeeDto {
  @IsString()
  @IsNotEmpty()
  @ApiProperty({
    required: true,
    type: String,
    example: 'f13b322b-f11f-4623-8a48-40d155eeffe7',
  })
  employerId: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({ required: true, type: String, example: 'Mack' })
  firstName: string;

  @IsString()
  @IsOptional()
  @ApiProperty({ required: false, type: String, example: 'Sam' })
  middleName?: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({ required: true, type: String, example: 'Smith' })
  lastName: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({ required: true, type: String, example: '09011221122' })
  phoneNumber: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({ required: true, type: String, example: 'example@email.com' })
  email: string;

  // @IsString()
  // @Optional()
  // @ApiProperty({ required: false, type: String })
  // bvn?: string;

  @IsNumber()
  @IsNotEmpty()
  @ApiProperty({ required: true, type: Number, example: 2000000 })
  grossSalary: number;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({ required: true, type: String, example: 'HR' })
  employeeRole: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({
    required: true,
    type: String,
    example: 'active',
  })
  employeeStatus: string;

  @IsString()
  @IsOptional()
  @ApiProperty({ required: false, type: String })
  nfcPan?: string;

  @IsString()
  @IsOptional()
  @ApiProperty({ required: false, type: String })
  nfcSerialNumber?: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({ required: true, type: String, example: 'Zenith Bank' })
  bankName: string;

  @IsString()
  @IsOptional()
  @ApiProperty({ required: false, type: String, example: '00923' })
  bankCode?: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({ required: true, type: String, example: 'Ada Mark' })
  accountName: string;

  @IsString()
  @IsNotEmpty()
  @MinLength(10)
  @ApiProperty({ required: true, type: String, example: '0201100000' })
  accountNumber: string;
}

export class UpdateEmployeeDto {
  @IsString()
  @IsOptional()
  @ApiProperty({ required: false, type: String, example: 'Mack' })
  firstName?: string;

  @IsString()
  @IsOptional()
  @ApiProperty({ required: false, type: String, example: 'Sam' })
  middleName?: string;

  @IsString()
  @IsOptional()
  @ApiProperty({ required: false, type: String, example: 'Smith' })
  lastName?: string;

  @IsString()
  @IsOptional()
  @ApiProperty({ required: false, type: String, example: '09011221122' })
  phoneNumber?: string;

  @IsNumber()
  @IsOptional()
  @ApiProperty({ required: false, type: Number, example: 2000000 })
  grossSalary?: number;

  @IsString()
  @IsOptional()
  @ApiProperty({ required: false, type: String, example: 'HR' })
  employeeRole?: string;

  @IsString()
  @IsOptional()
  @ApiProperty({
    required: false,
    type: String,
    example: 'active',
  })
  employeeStatus?: string;

  @IsString()
  @IsOptional()
  @ApiProperty({ required: false, type: String })
  nfcPan?: string;

  @IsString()
  @IsOptional()
  @ApiProperty({ required: false, type: String })
  nfcSerialNumber?: string;

  @IsString()
  @IsOptional()
  @ApiProperty({ required: false, type: String, example: 'Zenith Bank' })
  bankName?: string;

  @IsString()
  @IsOptional()
  @ApiProperty({ required: false, type: String, example: '00923' })
  bankCode?: string;

  @IsString()
  @IsOptional()
  @ApiProperty({ required: false, type: String, example: 'Ada Mark' })
  accountName?: string;

  @IsString()
  @IsOptional()
  @MinLength(10)
  @ApiProperty({ required: false, type: String, example: '0201100000' })
  accountNumber?: string;
}

export class TransferFromWalletDto {
  @IsString()
  @IsNotEmpty()
  @ApiProperty({ required: true, type: String, example: 'Aisha Sani' })
  accountName: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({ required: true, type: String, example: 'GTB' })
  bankName: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({ required: true, type: String })
  bankCode: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({ required: true, type: String, example: '0008978678' })
  accountNumber: string;

  @IsNumber()
  @IsNotEmpty()
  @ApiProperty({ required: true, type: Number, example: 1000 })
  amount: number;

  @IsString()
  @IsOptional()
  @ApiProperty({ required: false, type: String, example: 'Transfer to self' })
  remark: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({ type: String, required: true })
  reference: string;
}

export class EmployeeTransferFromWalletDto {
  @IsNumber()
  @IsNotEmpty()
  @ApiProperty({ required: true, type: Number, example: 1000 })
  amount: number;

  @IsString()
  @IsOptional()
  @ApiProperty({ required: false, type: String, example: 'Transfer to self' })
  remark: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({ type: String, required: true })
  reference: string;
}

export class TransferToEmployeeWalletDto {
  @IsString()
  @IsNotEmpty()
  @ApiProperty({ type: String, required: true })
  employeeId: string;

  @IsNumber()
  @IsNotEmpty()
  @ApiProperty({ type: Number, required: true })
  amount: number;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({ type: String, required: true })
  reference: string;
}

export class ActivateEmployeeDto {
  @IsString()
  @IsNotEmpty()
  @ApiProperty({ required: true, type: String, example: '000000' })
  otpCode: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({
    required: true,
    type: String,
    example: 'f13b322b-f11f-4623-8a48-40d155eeffe7',
  })
  employeeId: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({
    required: true,
    type: String,
    example: 'w13b322b-f11f-4623-8a48-40d155eeffe7',
  })
  otpId: string;
}

export class ChangeEmployeeStatusDto {
  @IsString()
  @IsNotEmpty()
  @ApiProperty({ required: true, type: String, example: 'inactive' })
  status: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({
    required: true,
    type: String,
    example: 'f13b322b-f11f-4623-8a48-40d155eeffe7',
  })
  employeeId: string;
}

export class RegisterPayrollAppWithLogoDto extends RegisterPayrollAppDto {
  @ApiProperty({
    type: 'string',
    format: 'binary',
    description: 'Image file to upload',
  })
  logo: any;
}

export class RegisterEmployerWithUtilityBillDto extends RegisterEmployerDto {
  @ApiProperty({
    type: 'string',
    format: 'binary',
    description: 'Utility bill file to upload',
  })
  utilityBill: any;
}

export class UpdateEmployerWithUtilityBillDto extends UpdateEmployerDto {
  @ApiProperty({
    type: 'string',
    format: 'binary',
    description: 'Utility bill file to upload',
    required: false,
  })
  @IsOptional()
  utilityBill: any;
}

export class DebitEmployerWalletDto extends TransferFromWalletDto {
  @IsNotEmpty()
  @IsString()
  @ApiProperty({ type: String, required: true })
  walletId: string;

  @IsNotEmpty()
  @IsString()
  @ApiProperty({ type: String, required: true })
  reference: string;
}

export class EmployeeAppAggregateWalletBalanceQueryDto {
  @ApiProperty({ type: String, required: false })
  ownerId?: string;

  @ApiProperty({ type: String, required: false })
  payrollAppId?: string;
}

export class EmployeeAppAggregateWalletBalanceQueryResponseDto {
  @ApiProperty({ type: Number, required: false })
  balance: number;
}

export class EmployeeAppVirtualPaymentRequestDto {
  @IsNotEmpty()
  @IsString()
  @ApiProperty({ type: String, required: false })
  amount: string;

  @IsNotEmpty()
  @IsString()
  @ApiProperty({ type: String, required: false })
  employerId: string;
}