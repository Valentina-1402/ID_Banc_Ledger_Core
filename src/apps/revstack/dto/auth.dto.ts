import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class RevstackUserLoginDTO {
  @ApiProperty({ required: true, type: String, example: 'doe@gmail.com' })
  @IsString()
  @IsNotEmpty()
  emailAddress: string;

  @ApiProperty({ required: true, type: String, example: '12gdft6222' })
  @IsString()
  @IsNotEmpty()
  password: string;
}

export class RevstackEmailVerificationDTO {
  @ApiProperty({ required: true, type: String, example: 'doe@gmail.com' })
  @IsString()
  @IsNotEmpty()
  emailAddress: string;
}

export class RevstackPhonelVerificationDTO {
  @ApiProperty({ required: true, type: String, example: '09192846374' })
  @IsString()
  @IsNotEmpty()
  emailAddress: string;
}

export class RevstackPhoneVerificationDTO {
  @ApiProperty({ required: true, type: String, example: 'doe@gmail.com' })
  @IsString()
  @IsNotEmpty()
  phoneNumber: string;
}

export class RevstackResetPasswordDTO {
  @ApiProperty({ required: true, type: String, example: '5ae3-duf8-fur4-8gr6' })
  @IsString()
  @IsNotEmpty()
  otpIdentifier: string;

  @ApiProperty({ required: true, type: String, example: 'doe@gmail.com' })
  @IsString()
  @IsNotEmpty()
  emailAddress: string;

  @ApiProperty({ required: true, type: String, example: 'un84ufu4d9f' })
  @IsString()
  @IsNotEmpty()
  newPassword: string;
}

export class RevstackOTPVerificationDTO {
  @ApiProperty({ required: true, type: String })
  @IsString()
  @IsNotEmpty()
  id: string;

  @ApiProperty({ required: true, type: String })
  @IsString()
  @IsNotEmpty()
  otp: string;
}
