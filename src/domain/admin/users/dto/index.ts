import { ApiProperty } from "@nestjs/swagger";
import { IsOptional, IsString } from "class-validator";

export class AdminUpdateCoreUserDto {
    @IsString()
    @IsOptional()
    @ApiProperty({ type: String, description: 'Email address', required: false })
    emailAddress?: string;

    @IsString()
    @IsOptional()
    @ApiProperty({ type: String, description: 'Phone number of the user', required: false })
    phoneNumber?: string;

    @IsString()
    @IsOptional()
    @ApiProperty({ type: String, description: 'NIN', required: false })
    nin?: string;
}