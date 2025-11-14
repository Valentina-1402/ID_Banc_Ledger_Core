import { IsNotEmpty, IsString } from 'class-validator';

export class QueryStatementWithRangeDto {
  @IsString()
  @IsNotEmpty()
  startDate: string;

  @IsString()
  @IsNotEmpty()
  endDate: string;
}
