import { ApiProperty } from "@nestjs/swagger";
export class WalletResponse {
    @ApiProperty({
        type: String,
      })
      accountNumber: string;
    
      @ApiProperty({
        type: String,
      })
      accountName: string;
    
      @ApiProperty({
        type: String,
      })
      currency: string;
    
      @ApiProperty({
        type: String,
      })
      ledgerAccountNumber: string;
    
      @ApiProperty({
        type: Number,
      })
      balance: number;
    
      @ApiProperty({
        type: String,
      })
      walletId: string;
    
      @ApiProperty({
        type: String,
      })
      ownerId: string;
    
      @ApiProperty({
        type: String,
      })
      walletProviders: string;
    
      @ApiProperty({
        type: String,
      })
      createdAt: string;
    
      @ApiProperty({
        type: String,
      })
      status: string;
    
      @ApiProperty({
        type: String,
      })
      organizationId: string;
    
      @ApiProperty({
        type: String,
      })
      tag: string;
    
      @ApiProperty({
        type: String,
      })
      customerWalletId: string;
    
      @ApiProperty({
        type: String,
      })
      customerId: string;
    
      @ApiProperty({
        type: String,
      })
      nubanAccountNumber: string;
    
      @ApiProperty({
        type: String,
      })
      userId: string;
    
      @ApiProperty({
        type: String,
      })
      owner: string;
}


export class CustomerWithhWalletResponse {
    @ApiProperty({
        type: [WalletResponse]
    })
    wallets : [WalletResponse]

    @ApiProperty({
        type: String,
      })
      organizationId: string;
    
      @ApiProperty({
        type: String
      })
      groupId: string;
    
      @ApiProperty({
        type: String
      })
      userId: string;
    
      @ApiProperty({
        enum: Object.values(['individual', 'business']),
      })
      type: 'individual' | 'business';
    
      @ApiProperty({
        type: String
      })
      name: string;
    
      @ApiProperty({
        enum: Object.values(['male', 'female']),
      })
      gender: 'male' | 'female';
    
      @ApiProperty({
        type: String
      })
      email: string;
    
      @ApiProperty({
        type: String
      })
      phone: string;
    
      @ApiProperty({
        type: String
      })
      nin: string;
    
      @ApiProperty({
        type: String
      })
      bvn: string;
    
      @ApiProperty({
        type: Boolean
      })
      isKycVerified: boolean;
  
  }
  