import { PaginationQueryDTO } from 'src/domain/kyc-service/common/pagination';
import { AdminUsersService } from './admin-users.service';
import { BaseResponse } from 'src/domain/kyc-service/common/response';
import {
  Get,
  Param,
  Post,
  Body,
  Put,
  Delete,
  Query,
  Controller,
  UseFilters,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiProperty,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { BaseAppExceptionsFilter } from 'src/core/exceptions';
import {
  AdminUsersResponse,
  MakeUserAdminDto,
  OneAdminResponse,
  RemoveAdminUserResponse,
} from './dtos';

class GetAllAdminResponseDto extends BaseResponse {
  @ApiProperty({ type: () => AdminUsersResponse })
  data!: AdminUsersResponse;
}

@ApiBearerAuth()
@ApiTags('super-admin')
@Controller('super-admin/admin')
@UseFilters(new BaseAppExceptionsFilter())
export class AdminUsersController {
  constructor(private readonly adminUsersService: AdminUsersService) {}

  @ApiResponse({
    description: 'admin get all users',
    type: GetAllAdminResponseDto,
  })
  @Get()
  async getAllUsers(
    @Query() paginationQueryDto: PaginationQueryDTO,
  ): Promise<AdminUsersResponse> {
    const allAdmins = await this.adminUsersService.getAllAdmin(
      paginationQueryDto,
    );
    return allAdmins;
  }

  @ApiResponse({
    description: 'admin get one users',
    type: OneAdminResponse,
  })
  @Get(':id')
  async getUserById(@Param('id') id: string): Promise<OneAdminResponse> {
    const user = await this.adminUsersService.getOneAdmin(id);
    return {
      user,
    };
  }

  @Post()
  async createAdmin(
    @Body() makeUserAdminDto: MakeUserAdminDto,
  ): Promise<OneAdminResponse> {
    const user = await this.adminUsersService.createAdmin(
      makeUserAdminDto.userId,
      makeUserAdminDto.type,
    );
    return {
      user,
    };
  }

  @Put(':id')
  async removeAdminUser(
    @Param('id') id: string,
  ): Promise<RemoveAdminUserResponse> {
    const user = await this.adminUsersService.removeAdmin(id);
    return user;
  }

  @Delete(':id')
  async deleteUser(@Param('id') id: string): Promise<RemoveAdminUserResponse> {
    const user = await this.adminUsersService.deleteAdmin(id);
    return user;
  }
}
