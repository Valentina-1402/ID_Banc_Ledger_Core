import { ApiProperty } from "@nestjs/swagger";
import { IsString, IsNotEmpty, IsBoolean } from "class-validator";

export class VerifyVNinDto {
    @IsString()
    @IsNotEmpty()
    @ApiProperty({ type: String, required: true })
    vNIN: string;
  
    @IsString()
    @IsNotEmpty()
    @ApiProperty({ type: String, required: true })
    firstName: string;
  
    @IsString()
    @IsNotEmpty()
    @ApiProperty({ type: String, required: true })
    lastName: string;

    @IsString()
    @IsNotEmpty()
    @ApiProperty({ type: String, required: true })
    customerReference: string;
}

export class VerifyNinDto {
    @IsString()
    @IsNotEmpty()
    @ApiProperty({ type: String, required: true })
    idNumber: string;
  
    @IsString()
    @IsNotEmpty()
    @ApiProperty({ type: String, required: true })
    firstName: string;
  
    @IsString()
    @IsNotEmpty()
    @ApiProperty({ type: String, required: true })
    lastName: string;

    @IsString()
    @IsNotEmpty()
    @ApiProperty({ type: String, required: true })
    customerReference: string;
}

export class VerifyBvnDto {
    @IsString()
    @IsNotEmpty()
    @ApiProperty({ type: String, required: true })
    idNumber: string;
  
    @IsString()
    @IsNotEmpty()
    @ApiProperty({ type: String, required: true })
    firstName: string;
  
    @IsString()
    @IsNotEmpty()
    @ApiProperty({ type: String, required: true })
    lastName: string;

    @IsString()
    @IsNotEmpty()
    @ApiProperty({ type: String, required: true })
    customerReference: string;
}

export class VerifyLicenseDto {
    @IsString()
    @IsNotEmpty()
    @ApiProperty({ type: String, required: true })
    idNumber: string;
  
    @IsString()
    @IsNotEmpty()
    @ApiProperty({ type: String, required: true })
    firstName: string;
  
    @IsString()
    @IsNotEmpty()
    @ApiProperty({ type: String, required: true })
    lastName: string;

    @IsString()
    @IsNotEmpty()
    @ApiProperty({ type: String, required: true })
    customerReference: string;
}

export class VerifyVoterCardDto {
    @IsString()
    @IsNotEmpty()
    @ApiProperty({ type: String, required: true })
    idNumber: string;
  
    @IsString()
    @IsNotEmpty()
    @ApiProperty({ type: String, required: true })
    firstName: string;
  
    @IsString()
    @IsNotEmpty()
    @ApiProperty({ type: String, required: true })
    lastName: string;

    @IsString()
    @IsNotEmpty()
    @ApiProperty({ type: String, required: true, example: "1990-01-01", description: "Date of birth in the format of YYYY-MM-DD" })
    dateOfBirth: string;

    @IsString()
    @IsNotEmpty()
    @ApiProperty({ type: String, required: true })
    customerReference: string;
}

export class VerifyPassportDto {
    @IsString()
    @IsNotEmpty()
    @ApiProperty({ type: String, required: true })
    passportNumber: string;
  
    @IsString()
    @IsNotEmpty()
    @ApiProperty({ type: String, required: true })
    firstName: string;
  
    @IsString()
    @IsNotEmpty()
    @ApiProperty({ type: String, required: true })
    lastName: string;

    @IsString()
    @IsNotEmpty()
    @ApiProperty({ type: String, required: true })
    customerReference: string;
}

export class VerifyAddressDto {
    @IsString()
    @IsNotEmpty()
    @ApiProperty({ type: String, required: true, description: "Customer's Reference" })
    customerReference: string;
  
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
    @ApiProperty({ type: String, required: true })
    firstName: string;
  
    @IsString()
    @IsNotEmpty()
    @ApiProperty({ type: String, required: true })
    lastName: string;

    @IsString()
    @IsNotEmpty()
    @ApiProperty({ type: String, required: true, description: 'Customer Phone Number' })
    phone: string;
}

export class VerifyBusinessAddressDto extends VerifyAddressDto {
    @IsNotEmpty()
    @IsBoolean()
    @ApiProperty({ type: Boolean, description: 'Can Reach out to Contact Person' })
    canContactPoc: boolean;

    @IsNotEmpty()
    @IsString()
    @ApiProperty({ type: String, description: 'RC number if company record doesnt carry one', required: true })
    rcNumber: string;

    @IsNotEmpty()
    @IsString()
    @ApiProperty({ example: 'Formal', description: 'Business Type', enum: ['Formal', 'Informal'], required: true })
    businessType: string;

    @IsNotEmpty()
    @IsString()
    @ApiProperty({ type: String, description: 'Registered business Name', required: true })
    businessName: string;
}

export class VerificationResponseDto {
    @ApiProperty({ type: String, required: true, description: 'Verification Status' })
    status: 'verified' | 'failed' | 'in_progress';

    @ApiProperty({ type: Object, required: true, description: 'Verification Summary' })
    summary: object;
}