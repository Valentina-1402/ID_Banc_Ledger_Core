/* eslint-disable @typescript-eslint/ban-types */
import { ArgumentMetadata, BadRequestException } from '@nestjs/common';
import { Injectable, PipeTransform } from '@nestjs/common';
import { plainToClass } from 'class-transformer';
import { validate } from 'class-validator';

@Injectable()
export class CustomValidationPipe implements PipeTransform<any> {
  async transform(value: any, { metatype }: ArgumentMetadata) {
    if (!metatype || !this.validateMetaType(metatype)) {
      return value;
    }

    if (!this.isEmpty(value)) {
      throw new BadRequestException('No payload provided');
    }

    const object = plainToClass(metatype, value);
    const errors = await validate(object);

    if (errors.length > 0) {
      const errStrings = this.errorsAsString(errors);
      throw new BadRequestException(errStrings);
    }

    return value;
  }
  private validateMetaType(metatype: Function): boolean {
    const types: Function[] = [String, Boolean, Number, Array, Object];
    return !types.includes(metatype);
  }
  private isEmpty(value: any) {
    const keys = Object.keys(value);
    if (keys.length < 1) {
      return true;
    }
    return value;
  }

  private errorsAsString(errors: Array<any>) {
    const err = errors.map((err: any) => {
      return (
        err.constraints || {
          message: 'a validation error occurred, check your request body',
        }
      );
    });

    let errorss = Object.values(err);

    errors = errorss.map((err) => {
      return Object.values(err);
    });
    errorss = [].concat(...errors);
    const error = errors.join();
    return error;
  }
}
