import { ApiProperty } from "@nestjs/swagger";
import { IsBoolean, IsNotEmpty, IsOptional, IsString } from "class-validator";

export class CreateUserKycProfileDto {
    @IsNotEmpty()
    @IsString()
    @ApiProperty({ type: String, description: 'User ID' })
    userId: string;

    // @IsNotEmpty()
    // @IsString()
    // @ApiProperty({ type: String, description: 'User wallet ID' })
    // walletId: string;

    @IsNotEmpty()
    @IsString()
    @ApiProperty({ example: 'BVN', description: 'Type of ID', enum: ['BVN', 'NIN'] })
    idType: string;

    @IsNotEmpty()
    @IsString()
    @ApiProperty({ type: String, description: 'ID number' })
    idNumber: string;

    @IsOptional()
    @IsString()
    @ApiProperty({ type: String, description: 'Optional first name', required: false })
    firstName?: string;

    @IsOptional()
    @IsString()
    @ApiProperty({ type: String, description: 'Optional last name', required: false })
    lastName?: string;
}

export class CustomerKycAddressDto {
    @IsString()
    @IsNotEmpty()
    @ApiProperty({ type: String, required: true, description: 'Address street to be verified' })
    street: string;
  
    @IsString()
    @IsNotEmpty()
    @ApiProperty({ type: String, required: true, description: 'Local govt area to be verified' })
    lgaName: string;

    @IsString()
    @IsNotEmpty()
    @ApiProperty({ type: String, required: true, description: 'Address State Name' })
    stateName: string;

    @IsString()
    @IsNotEmpty()
    @ApiProperty({ type: String, required: true, description: 'Address city to be verified' })
    city: string;

    @IsString()
    @IsNotEmpty()
    @ApiProperty({ type: String, required: true, description: 'Customer Phone Number' })
    phone: string;
}

export class UpgradeUserKycProfileDto {
    @IsNotEmpty()
    @IsString()
    @ApiProperty({ type: String, description: 'User ID' })
    userId: string;

    // @IsNotEmpty()
    // @IsString()
    // @ApiProperty({ type: String, description: 'User wallet ID' })
    // walletId: string;

    @IsOptional()
    @IsString()
    @ApiProperty({ example: 'LICENSE', description: 'Type of ID', enum: ['LICENSE', 'PASSPORT'], required: false })
    idType?: string;

    @IsOptional()
    @IsString()
    @ApiProperty({ type: String, description: 'ID number', required: false })
    idNumber?: string;

    @IsOptional()
    @ApiProperty({ type: CustomerKycAddressDto, description: 'Customer Address (Required for TIER 3 Upgrade)', required: false })
    address?: CustomerKycAddressDto;
}

export class BusinessDirectorDto {
    @ApiProperty({ type: String, description: 'Director full name' })
    fullName: string;

    @ApiProperty({ type: String, description: 'BVN number', required: false, })
    bvn?: string;

    @ApiProperty({ type: String, description: 'NIN Number', required: false, })
    nin?: string;

    @ApiProperty({ type: String, description: 'Valid ID image url', required: false, })
    validIdUrl?: string;
}
export class BusinessInfoDto {
    @ApiProperty({ type: String, description: 'Name of business' })
    businessName: string;

    @ApiProperty({ type: String, description: 'Business email' })
    emailAddress: string;

    @ApiProperty({ type: Object, description: 'Social media handles', isArray: true, required: false, })
    socialMediaHandles?: Record<string, any>[];

    @ApiProperty({ type: String, description: 'Registered address of the business', required: false, })
    registeredAddress?: string;

    @ApiProperty({ type: String, description: 'Address of the business', required: false, })
    businessAddress?: string;

    @ApiProperty({ type: String, description: 'Tax Identification number', required: false, })
    taxIdNumber: string;

    @ApiProperty({ type: String, description: 'Nature of the business', required: false, })
    natureOfBusiness?: string;

    @ApiProperty({ type: String, description: 'Image Url of the cac document', required: false, })
    cacDocumentUrl?: string;

    @ApiProperty({ type: String, description: 'Memorandom and articles of association image urls', isArray: true, required: false, })
    memorandomAndArticlesOfAssociationUrls: string[];

    @ApiProperty({ type: BusinessDirectorDto, description: 'Memorandom and articles of association image urls', isArray: true })
    listOfDirectors: BusinessDirectorDto[];
  }

export class CreateOrganizationKycProfileDto {
    @IsNotEmpty()
    @IsString()
    @ApiProperty({ type: String, description: 'Organization ID' })
    organizationId: string;

    // @IsNotEmpty()
    // @IsString()
    // @ApiProperty({ type: String, description: 'Organization wallet ID' })
    // walletId: string;

    @IsOptional()
    @ApiProperty({ type: CustomerKycAddressDto, description: 'Customer Address (Required for TIER 3 Upgrade)' })
    address?: CustomerKycAddressDto;

    // @IsOptional()
    // @IsString()
    // @ApiProperty({ type: String, description: 'Optional business owner first name', required: false })
    // firstName?: string; 

    // @IsOptional()
    // @IsString()
    // @ApiProperty({ type: String, description: 'Optional business owner last name', required: false })
    // lastName?: string;

    // @IsNotEmpty()
    // @IsBoolean()
    // @ApiProperty({ type: Boolean, description: 'Can Reach out to Contact Person' })
    // canContactPoc: boolean;

    @IsOptional()
    @IsString()
    @ApiProperty({ type: String, description: 'RC number if company record doesnt carry one', required: false })
    rcNumber?: string;

    @IsNotEmpty()
    @IsString()
    @ApiProperty({ example: 'Formal', description: 'Business Type', enum: ['Formal', 'Informal'], required: true })
    businessType: string;

    @IsNotEmpty()
    @ApiProperty({ type: BusinessInfoDto, description: 'Business Info' })
    businessInfo: BusinessInfoDto;
}

export class GetUserKycProfileDto {
    // @IsNotEmpty()
    // @IsString()
    // @ApiProperty({ type: String, description: 'User ID' })
    // userId: string;

    @IsNotEmpty()
    @IsString()
    @ApiProperty({ type: String, description: 'User wallet ID' })
    walletId: string;
}

export class GetOrganizationKycProfileDto {
    @IsNotEmpty()
    @IsString()
    @ApiProperty({ type: String, description: 'Organization ID' })
    organizationId: string;

    // @IsNotEmpty()
    // @IsString()
    // @ApiProperty({ type: String, description: 'Organization wallet ID' })
    // walletId: string;
}

export class ConfirmAddressVerificationDto {
    @IsOptional()
    @IsString()
    @ApiProperty({ type: String, description: 'Organization ID - Optional', required: false })
    organizationId?: string;

    @IsOptional()
    @IsString()
    @ApiProperty({ type: String, description: 'User ID - Optional', required: false })
    userId?: string;

    @IsNotEmpty()
    @IsString()
    @ApiProperty({ type: String, description: 'User/Organization wallet ID', required: true })
    walletId: string;
}