import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class AddCommentToInvoiceDto {
  @ApiProperty({ type: String, required: true })
  @IsNotEmpty()
  @IsString()
  invoiceId: string;

  @ApiProperty({ type: String, required: true })
  @IsNotEmpty()
  @IsString()
  comment: string;
}

export class DeleteCommentDto {
  @ApiProperty({ type: String, required: true })
  @IsNotEmpty()
  @IsString()
  invoiceId: string;

  @ApiProperty({ type: String, required: true })
  @IsNotEmpty()
  @IsString()
  commentId: string;
}
