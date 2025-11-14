import { IsNotEmpty, IsOptional, IsString } from 'class-validator';

class CreateAuditLogDto {
  @IsNotEmpty()
  @IsString()
  user: string;

  @IsNotEmpty()
  @IsString()
  userId: string;

  @IsOptional()
  @IsString()
  ipAddress: string;

  @IsNotEmpty()
  @IsString()
  event: string;

  @IsNotEmpty()
  @IsString()
  authType: string;

  @IsNotEmpty()
  @IsString()
  outcome: string;
}
