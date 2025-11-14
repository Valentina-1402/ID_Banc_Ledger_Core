import {
  Controller,
  Param,
  Get,
  Patch,
  Body,
  Delete,
  Query,
  Post,
} from '@nestjs/common';
import { UserAdminService } from './user-admin.service';
import {
  successResponse,
  StandardResponseDto,
} from '../../../core/http/responses/common.response';
import { UserRepresentation } from '../../../core/types/models/user.representation';
import {
  ApiBody,
  ApiResponse,
  ApiBearerAuth,
  ApiParam,
  ApiTags,
  ApiOperation,
} from '@nestjs/swagger';
import { UserResponse } from '../../../core/http/responses/models/user.response';
import { UpdateUserInfoDTO } from '../../../core/http/responses/models/auth.response';
import {
  HttpResourceQuery,
  PaginationQueryDto,
} from 'src/core/utils/paginator/query-dto';
import { AdminUpdateCoreUserDto } from './dto';

@Controller('admin/users/')
@ApiBearerAuth()
@ApiTags('users admin')
export class UsersAdminController {
  constructor(private readonly userAdminService: UserAdminService) {}

  // @Get()
  // @ApiResponse({
  //   description: 'admin get all users',
  //   type: [UserResponse],
  // })
  // async getUsers(): Promise<StandardResponseDto<UserRepresentation[]>> {
  //   const users = await this.userAdminService.getUsers();
  //   return successResponse(users);
  // }

  @Get(':id')
  @ApiResponse({
    description: 'admin get one user',
    type: UserResponse,
  })
  async getUser(
    @Param('id') id: string,
  ): Promise<StandardResponseDto<UserRepresentation>> {
    const user = await this.userAdminService.getUser(id);
    return successResponse(user);
  }

  @Patch(':userId')
  @ApiParam({
    name: 'userId',
    description: 'user id',
    type: String,
  })
  @ApiBody({
    description: 'admin update user request body',
    type: UpdateUserInfoDTO,
  })
  @ApiResponse({
    description: 'admin update one user',
    type: UserResponse,
  })
  async updateUser(
    @Body() body: UpdateUserInfoDTO,
    @Param('userId') userId: string,
  ) {
    const user = await this.userAdminService.updateUser(userId, body);
    return successResponse(user);
  }

  @Delete(':userId')
  @ApiParam({
    name: 'userId',
    description: 'user id',
    type: String,
  })
  @ApiResponse({
    description: 'admin delete one user',
    type: UserResponse,
  })
  async deleteUser(@Param('userId') userId: string) {
    const user = await this.userAdminService.deleteUser(userId);
    return successResponse(user);
  }

  @Get('/little/users')
  async listLittleUsers(@Query() query: PaginationQueryDto) {
    const queryInput = HttpResourceQuery.extractQuery(query);
    const resp = await this.userAdminService.listLittleUsers({
      queryInput,
    });

    return resp;
  }

  @Post('/little/users/invite-parent/:childId')
  async inviteLittleParent(@Param('childId') childId: string) {
    await this.userAdminService.inviteLittleParent(childId);

    return {
      message: 'parents invited',
    };
  }

  @Get('/list/all')
  async listUsers(@Query() query: PaginationQueryDto) {
    const queryInput = HttpResourceQuery.extractQuery(query);

    const resp = await this.userAdminService.listAllUsers({
      queryInput,
    });

    return resp;
  }

  @Post('/update/core-user/:userId')
  @ApiParam({
    type: String,
    name: 'userId',
    description: 'user id',
  })
  @ApiOperation({
    summary: 'update core user',
    description: 'update core user',
  })
  @ApiBody({
    type: AdminUpdateCoreUserDto,
  })
  async updateCoreUser(
    @Param('userId') userId: string,
    @Body() body: AdminUpdateCoreUserDto,
  ) {
    const user = await this.userAdminService.updateCoreUser(userId, body);
    return successResponse(user);
  }
}
