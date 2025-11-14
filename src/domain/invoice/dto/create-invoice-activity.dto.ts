import { IsNotEmpty, IsString } from 'class-validator';

export class CreateInvoiceActivityDto {
  @IsNotEmpty()
  @IsString()
  invoiceId: string;

  @IsNotEmpty()
  @IsString()
  activity: string;

  @IsNotEmpty()
  @IsString()
  userId: string;
}
