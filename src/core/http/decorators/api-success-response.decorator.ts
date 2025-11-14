import { ApiExtraModels, ApiOkResponse, getSchemaPath } from '@nestjs/swagger';
import { applyDecorators, Type } from '@nestjs/common';
import { StandardResponseDto } from '../responses/common.response';

export const apiSuccessResponse = <DataDto extends Type<unknown>>(
  dataDto: DataDto,
): MethodDecorator =>
  applyDecorators(
    ApiExtraModels(StandardResponseDto, dataDto),
    ApiOkResponse({
      schema: {
        allOf: [
          { $ref: getSchemaPath(StandardResponseDto) },
          {
            properties: {
              data: {
                $ref: getSchemaPath(dataDto),
              },
            },
          },
        ],
      },
    }),
  );
