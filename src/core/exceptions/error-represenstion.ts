import { ApiProperty } from '@nestjs/swagger';
import { ValidationErrorRepresentation } from './validation-error';

export class ErrorRepresentation {
  @ApiProperty()
  readonly message: string;

  @ApiProperty({ required: false })
  readonly validationErrors: Array<ValidationErrorRepresentation | string>;

  @ApiProperty({ required: false })
  readonly error: Error | undefined;

  constructor(
    message: string,
    validationErrors?: Array<ValidationErrorRepresentation | string>,
  ) {
    this.message = message;
    this.validationErrors = validationErrors ? validationErrors : [message];
  }
}
