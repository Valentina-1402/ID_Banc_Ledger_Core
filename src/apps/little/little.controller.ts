/* eslint-disable no-useless-catch */
import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  Query,
  UseFilters,
} from '@nestjs/common';
import {
  ApiBasicAuth,
  ApiBearerAuth,
  ApiBody,
  ApiConsumes,
  ApiOperation,
  ApiParam,
  ApiResponse,
  ApiSecurity,
  ApiTags,
} from '@nestjs/swagger';
import { BaseAppExceptionsFilter } from 'src/core/exceptions';
import {
  StandardResponseDto,
  successResponse,
} from 'src/core/http/responses/common.response';
import {
  AddUserOnLittleDto,
  LittleLoginDto,
  LittleLoginResponse,
  LittleLoginWithPhoneOtpDto,
  OnboardChildOnLittleDto,
  OnboardChildOnLittleResponse,
  OnboardParentOnLittleDto,
  OnboardParentOnLittleResponse,
  OnboardStaffOnLittleDto,
  OnboardStaffOnLittleResponse,
  OnboardUserOnLittleDto,
  OnboardUserOnLittleResponse,
  OpenChildCardTransactionLimitResponseDto,
  OpenOnboardChildOnLittleDto,
  OpenOnboardChildOnLittleResponseDto,
  OpenOnboardParentOnLittleDto,
  OpenOnboardParentOnLittleResponseDto,
  RegisterOrganizationOnLittleDto,
  RegisterOrganizationOnLittleResponse,
  RegisterUserOnLittleDto,
  RegisterUserOnLittleResponse,
  UpdateChildOrParentOnLittleDto,
} from './dto/onboard.dto';
import { OnboardService } from './onboard/onboard.service';
import {
  BlockUserCardDto,
  BlockUserCardResponse,
  ChargeLittleCardPaymentDto,
  ChargeNfcCardDto,
  ConnectCardToChildDto,
  ConnectCardToLittleUserDto,
  ConnectCardToLittleUserResponse,
  CreateChildCardPaymentDto,
  CreateStaffCardPaymentDto,
  GetUserCardResponse,
  RemoveCardFromChildDto,
  RemoveCardFromChildResponse,
  UnblockUserCardDto,
  UnblockUserCardResponse,
  UpdateLittleCardReplacementStatusDto,
  UpdateLittleNewCardDto,
} from './dto/card.dto';
import { CardService } from './card/card.service';
import {
  AssignWalletToLittleUserDto,
  GetLittleOrganizationSettlementWalletResponse,
  LittleUserWalletsResponse,
  ParentFundChildDto,
  ParentFundChildResponse,
  UpdateLittleUserWalletDto,
  UpdateLittleUserWalletResponse,
} from './dto/wallet.dto';
import { LittleWalletService } from './wallet/wallet.service';
import { LittleService } from './little.service';
import {
  CheckParentOnLittleDto,
  ConnectChildTFamilyDto,
  ConnectChildTFamilyResponse,
  CreateLittleAppAttendanceDTO,
  CreateLittleAppAttendanceResponseDTO,
  CreatePosProfileDTO,
  CreatePosProfileResponse,
  FamilyInfo2Response,
  FamilyInfoResponse,
  GetLittleUsersByUserIdResponse,
  LittleAccessLocationResponse,
  LittleAppAggregateWalletBalanceQueryDto,
  LittleChildInfoSingleDto,
  LittleOrganizationDTO,
  LittleStaffInfoDto,
  SwitchUserSchoolDto,
  SwitchUserSchoolResponse,
} from './dto/little.dto';
import { HttpResourceQuery, PaginationQueryDto } from 'src/core/utils/paginator/query-dto';
import { PaginatedResponseWithJoins } from 'src/core/types/types';
import { TransactionByWalletDto } from 'src/domain/wallet/dto/wallet.dto';
import {
  ResetPasswordDto,
  ResetPasswordOtpDto,
} from 'src/domain/auth/auth.dto';
import { AccessLocationsService } from 'src/domain/access-locations/access-locations.service';
import { CreatePaymentLinkOrderDto, FetchSchoolPaymentLinkProductsDto } from '../schoolablepay/payment-links/dto';
import { ChargeLittlePaymentLinkOrderDto } from 'src/domain/admin/little/dto';

@ApiBearerAuth()
@ApiBasicAuth()
@ApiSecurity({
  'x-pos-key': [],
  'x-api-key': [],
  'x-pauth-key': [],
})
@ApiTags('app/little')
@UseFilters(BaseAppExceptionsFilter)
@Controller('app/little')
export class LittleController {
  constructor(
    private readonly onboardService: OnboardService,
    private readonly cardService: CardService,
    private readonly walletService: LittleWalletService,
    private readonly littleService: LittleService,
    private readonly accessLocationService: AccessLocationsService,
  ) {}
  @Get()
  async testEndpoint() {
    return successResponse({
      message: 'Authenticated pass',
    });
  }

  @Post('onboard/organization')
  @ApiBody({
    type: RegisterOrganizationOnLittleDto,
    description: 'Register organization on the little app',
  })
  @ApiResponse({
    type: RegisterOrganizationOnLittleResponse,
  })
  async registerOrganizationOnLittle(
    @Body() body: RegisterOrganizationOnLittleDto,
  ): Promise<StandardResponseDto<RegisterOrganizationOnLittleResponse>> {
    const resp = await this.onboardService.registerOrganization({
      ...body,
      shouldCreateSettlementWallet: body.enablePockedMoney,
    });

    return successResponse(resp);
  }

  @Post('onboard/register-user')
  @ApiBody({
    type: RegisterUserOnLittleDto,
    description: 'Register user on the little app',
  })
  @ApiResponse({
    type: RegisterUserOnLittleResponse,
  })
  async registerUserOnLittle(
    @Body() body: RegisterUserOnLittleDto,
  ): Promise<StandardResponseDto<RegisterUserOnLittleResponse>> {
    const resp = await this.onboardService.registerUser(body);

    return successResponse({
      littleUerId: resp.id,
    });
  }

  @Post('onboard/add-user-to-litle')
  @ApiBody({
    type: AddUserOnLittleDto,
    description: 'Register user on the little app',
  })
  @ApiResponse({
    type: RegisterUserOnLittleResponse,
  })
  async addUserOnLittle(
    @Body() body: AddUserOnLittleDto,
  ): Promise<StandardResponseDto<RegisterUserOnLittleResponse>> {
    const resp = await this.onboardService.addUserToLittle(body);

    return successResponse({
      littleUerId: resp.id,
    });
  }

  @Post('onboard/user')
  @ApiBody({
    type: OnboardUserOnLittleDto,
    description: 'Onboard user on the little app',
  })
  @ApiResponse({
    type: OnboardUserOnLittleResponse,
  })
  async onboardUserOnLittle(
    @Body() body: OnboardUserOnLittleDto,
  ): Promise<StandardResponseDto<OnboardUserOnLittleResponse>> {
    const resp = await this.onboardService.onboardUserOnLittle(body);

    return successResponse(resp);
  }

  @Post('onboard/parent')
  @ApiBody({
    type: OnboardParentOnLittleDto,
    description: 'Onboard parent on the little app',
  })
  @ApiResponse({
    type: OnboardParentOnLittleResponse,
  })
  async onboardParentOnLittle(
    @Body() body: OnboardParentOnLittleDto,
  ): Promise<StandardResponseDto<OnboardParentOnLittleResponse>> {
    const resp = await this.onboardService.onboardParentOnLittle(body);

    return successResponse(resp);
  }

  @ApiResponse({
    type: LittleOrganizationDTO,
  })
  @Get('open/get-org-by-slug/:slug')
  async getLittleOrganizationBySlug(
    @Param('slug') slug: string,
  ): Promise<StandardResponseDto<LittleOrganizationDTO>> {
    const org = await this.littleService.getLittleOrganizationBySlug(slug);
    return successResponse(org);
  }

  @ApiResponse({
    type: LittleLoginResponse,
  })
  @Post('open/login')
  async littleLogin(
    @Body() body: LittleLoginDto,
  ): Promise<StandardResponseDto<LittleLoginResponse>> {
    const org = await this.onboardService.littleLogin(body);
    return successResponse(org);
  }

  @Post('open/phone-otp/login')
  @ApiBody({
    description: 'Login with phone and otp code',
    type: LittleLoginWithPhoneOtpDto,
  })
  @ApiResponse({
    type: LittleLoginResponse,
  })
  async loginWithPhone(
    @Body() body: LittleLoginWithPhoneOtpDto,
  ): Promise<StandardResponseDto<LittleLoginResponse>> {
    const auth = await this.onboardService.otpLogin({
      phoneNumber: body.phoneNumber,
      otp: body.otpCode,
      otpId: body.otpId,
      deviceToken: body.deviceToken,
    });

    return successResponse(auth);
  }

  @Post('open/password/reset/otp')
  @ApiBody({
    description: 'Send Password Reset otp email',
    type: ResetPasswordOtpDto,
  })
  async sendPasswordResetOtp(@Body() body: ResetPasswordOtpDto) {
    const otp = await this.onboardService.sendMailForgotPasswordOtp(body);
    return successResponse({ id: otp.id });
  }

  @Post('open/password/reset')
  @ApiBody({
    description: 'Reset user password and login the little user.',
    type: ResetPasswordDto,
  })
  @ApiResponse({
    type: LittleLoginResponse,
  })
  async passwordReset(
    @Body() body: ResetPasswordDto,
  ): Promise<StandardResponseDto<LittleLoginResponse>> {
    const auth = await this.onboardService.resetPassword(body);
    return successResponse(auth);
  }

  @Post('onboard/child')
  @ApiBody({
    type: OnboardChildOnLittleDto,
    description: 'Onboard Child on the little app',
  })
  @ApiResponse({
    type: OnboardChildOnLittleResponse,
  })
  async onboardChildOnLittle(
    @Body() body: OnboardChildOnLittleDto,
  ): Promise<StandardResponseDto<OnboardChildOnLittleResponse>> {
    const resp = await this.onboardService.onboardChildOnLittle(body);

    return successResponse(resp);
  }

  @Post('card/connect-to-child')
  @ApiBody({
    type: ConnectCardToChildDto,
    description: 'Connect / Link card to a child on little',
  })
  @ApiResponse({
    type: ConnectCardToLittleUserResponse,
  })
  async connectCardToChild(
    @Body() body: ConnectCardToChildDto,
  ): Promise<StandardResponseDto<ConnectCardToLittleUserResponse>> {
    await this.cardService.connectCardToChild(body);

    return successResponse({
      message: 'Card linked to child',
    });
  }

  @Post('card/remove-from-child')
  @ApiBody({
    type: RemoveCardFromChildDto,
    description: 'Remove / Unlink card from a child on little',
  })
  @ApiResponse({
    type: RemoveCardFromChildResponse,
  })
  async removeCardFromChild(
    @Body() body: RemoveCardFromChildDto,
  ): Promise<StandardResponseDto<RemoveCardFromChildResponse>> {
    await this.cardService.removeCardFromChild(body);

    return successResponse({
      message: 'Card un-linked from child',
    });
  }

  @Post('card/block')
  @ApiBody({
    type: BlockUserCardDto,
    description: 'Block user card on little',
  })
  @ApiResponse({
    type: BlockUserCardResponse,
  })
  async blockCard(
    @Body() body: BlockUserCardDto,
  ): Promise<StandardResponseDto<BlockUserCardResponse>> {
    await this.cardService.blockLittleUserCard(body.littleUserId);

    return successResponse({
      message: 'Little user card blocked!!!',
    });
  }

  @Post('card/unblock')
  @ApiBody({
    type: UnblockUserCardDto,
    description: 'Unblock user card from on little',
  })
  @ApiResponse({
    type: UnblockUserCardResponse,
  })
  async unblockCard(
    @Body() body: UnblockUserCardDto,
  ): Promise<StandardResponseDto<UnblockUserCardResponse>> {
    await this.cardService.unblockLittleUserCard(body.littleUserId);

    return successResponse({
      message: 'Little user card blocked!!!',
    });
  }

  @Post('/card/charge-nfc')
  async chargeNfcCard(@Body() body: ChargeNfcCardDto): Promise<
    Promise<
      StandardResponseDto<{
        status: string;
      }>
    >
  > {
    try {
      const qrCode = await this.cardService.chargeNfcCard({
        ...body,
      });

      return successResponse({
        status: 'success',
        qrCode,
      });
    } catch (e) {
      throw e;
    }
  }

  @Post('/card/charge-nfc-queued')
  async chargeNfcCardQueued(@Body() body: ChargeNfcCardDto): Promise<
    Promise<
      StandardResponseDto<{
        status: string;
      }>
    >
  > {
    try {
      const qrCode = await this.cardService.chargeNfcCard({
        ...body,
      }, true);

      return successResponse({
        status: 'success',
        qrCode,
      });
    } catch (e) {
      throw e;
    }
  }

  @ApiResponse({
    type: GetLittleUsersByUserIdResponse,
  })
  @Get('user/list-by-user-id/:userId')
  async getLittleUserByUserId(
    @Param('userId') userId: string,
  ): Promise<StandardResponseDto<GetLittleUsersByUserIdResponse>> {
    const users = await this.littleService.getLittleUsersByUserId(userId);
    return successResponse({
      littleUsers: users,
    });
  }

  @ApiResponse({
    type: LittleOrganizationDTO,
  })
  @Get('organization/by-org-id/:organizationId')
  async getLittleOrganizationById(
    @Param('organizationId') organizationId: string,
  ): Promise<StandardResponseDto<LittleOrganizationDTO>> {
    const org = await this.littleService.getLittleOrganizationById(
      organizationId,
    );
    return successResponse(org);
  }

  @ApiResponse({
    type: GetUserCardResponse,
  })
  @Get('card/user-card/:littleUserId')
  async getUserCard(
    @Param('littleUserId') littleUserId: string,
  ): Promise<StandardResponseDto<GetUserCardResponse | undefined>> {
    const card = await this.cardService.getUserCard(littleUserId);
    return successResponse(card);
  }

  @ApiResponse({
    type: GetUserCardResponse,
  })
  @Get('card/user-card-by-pan/:cardPan')
  async getUserCardByPan(
    @Param('cardPan') cardPan: string,
  ): Promise<StandardResponseDto<GetUserCardResponse>> {
    const card = await this.cardService.getCardInfoByPan(cardPan);
    return successResponse(card);
  }

  @ApiResponse({
    type: GetUserCardResponse,
  })
  @Get('card/user-card-by-nuban-account/:accountNumber')
  async getUserCardByNubanAccountNumber(
    @Param('accountNumber') accountNumber: string,
  ): Promise<StandardResponseDto<GetUserCardResponse>> {
    const card = await this.cardService.getCardInfoByNubanAccountNumber(
      accountNumber,
    );
    return successResponse(card);
  }

  @Post('wallet/update')
  @ApiBody({
    type: UpdateLittleUserWalletDto,
    description: 'Updates the account name of the little user wallet',
  })
  @ApiResponse({
    type: UpdateLittleUserWalletResponse,
  })
  async updateLittleUserWallet(
    @Body() body: UpdateLittleUserWalletDto,
  ): Promise<StandardResponseDto<UpdateLittleUserWalletResponse>> {
    await this.walletService.updateLittleUserWallet(body);

    return successResponse({
      message: 'Little user wallet updated!!!',
    });
  }

  @Post('wallet/parent/fund-child')
  @ApiBody({
    type: ParentFundChildDto,
    description: "Enables parent to fund their children's wallet",
  })
  @ApiResponse({
    type: ParentFundChildResponse,
  })
  async parentFundChild(
    @Body() body: ParentFundChildDto,
  ): Promise<StandardResponseDto<ParentFundChildResponse>> {
    await this.walletService.parentFundChild(body);

    return successResponse({
      message: 'Wallet funded!!!',
    });
  }

  @ApiResponse({
    type: FamilyInfoResponse,
  })
  @Get('family/info/:familyId')
  async getFamilyInfo(
    @Param('familyId') familyId: string,
  ): Promise<StandardResponseDto<FamilyInfoResponse>> {
    const card = await this.littleService.getLittleFamilyInfo(familyId);
    return successResponse(card);
  }

  @ApiResponse({
    type: GetUserCardResponse,
  })
  @Get('wallet/user-wallets/:littleUserId')
  async getUserWallets(
    @Param('littleUserId') littleUserId: string,
  ): Promise<StandardResponseDto<LittleUserWalletsResponse>> {
    const wallets = await this.walletService.getLittleUserWallets(littleUserId);
    return successResponse({
      wallets,
    });
  }

  @ApiResponse({
    type: GetUserCardResponse,
  })
  @Get('wallet/org-settlement/:organizationId')
  async getOrganizationSettlementWallets(
    @Param('organizationId') organizationId: string,
  ): Promise<
    StandardResponseDto<GetLittleOrganizationSettlementWalletResponse>
  > {
    const wallet =
      await this.walletService.getLittleOrganizationSettlementWallet(
        organizationId,
      );
    return successResponse({
      wallet,
    });
  }

  @Get('wallet/transactions/little-user/:accountNumber')
  async getLittleUserWalletTransactions(
    @Param('accountNumber') accountNumber: string,
    @Query() query: PaginationQueryDto,
  ): Promise<PaginatedResponseWithJoins<TransactionByWalletDto>> {
    return this.walletService.getTransactionsByAccountNumber({
      query,
      accountNumber,
    });
  }

  @ApiResponse({
    // type: GetUserCardResponse,
  })
  @Get('wallet/transactions/little-organization/:accountNumber')
  async getLittleOrganizationWalletTransactions(
    @Param('accountNumber') accountNumber: string,
    @Query() query: PaginationQueryDto,
  ) {
    // TODO: check whether the wallet belongs to an org in little
    const walletTxList =
      await this.walletService.getTransactionsByAccountNumber({
        accountNumber,
        query,
      });
    return successResponse(walletTxList);
  }

  @Get('/notification/send/child-account-to-parent/:organizationId')
  async sendChildrensAccountNumberToParents(
    @Param('organizationId') organizationId: string,
  ): Promise<
    StandardResponseDto<{
      status: string;
    }>
  > {
    this.walletService
      .emitChildrenAccountData({
        organizationId,
      })
      .then();

    return successResponse({
      status: 'Processing',
    });
  }

  @ApiResponse({
    type: CreatePosProfileResponse,
  })
  @ApiBody({
    type: CreatePosProfileDTO,
  })
  @Post('/pos/profile')
  async createPosProfile(
    @Body() body: CreatePosProfileDTO,
  ): Promise<CreatePosProfileResponse> {
    const res = await this.littleService.createPosProfile(body);

    return res;
  }

  @Post('/card/payment')
  @ApiBody({
    type: CreateChildCardPaymentDto,
    description: 'Charge card replacement - ID card - New card',
  })
  @ApiOperation({
    description:
      'Charges for card payment. Eg. Replacement, ID Card, New Card, NFC Card',
  })
  @ApiConsumes('application/json')
  async createLittleCardPayment(@Body() body: CreateChildCardPaymentDto) {
    const response = await this.walletService.createLittleCardPayment(body);
    return successResponse(response);
  }

  @ApiResponse({
    type: FamilyInfoResponse,
  })
  @Get('/private-auth/parents/info/:phoneNumber')
  async getFamilyInfoByPhoneNumber(
    @Param('phoneNumber') phoneNumber: string,
  ): Promise<StandardResponseDto<FamilyInfo2Response>> {
    const response = await this.littleService.getLittleParentsInfoByPhoneNumber(
      phoneNumber,
    );
    return successResponse(response);
  }

  @ApiResponse({
    type: FamilyInfoResponse,
  })
  @Get('/private-auth/staff/info/:phoneNumber')
  async getStaffInfoByPhoneNumber(
    @Param('phoneNumber') phoneNumber: string,
  ): Promise<StandardResponseDto<LittleStaffInfoDto>> {
    const response = await this.littleService.getLittleStaffInfoByPhoneNumber(
      phoneNumber,
    );
    return successResponse(response);
  }

  @Post('family/connect-child-to-family')
  @ApiBody({
    type: ConnectChildTFamilyDto,
    description:
      'Connects child to the given family, removes child from previous family if found',
  })
  @ApiResponse({
    type: ConnectChildTFamilyResponse,
  })
  async connectChildToFamily(
    @Body() body: ConnectChildTFamilyDto,
  ): Promise<StandardResponseDto<ConnectChildTFamilyResponse>> {
    await this.littleService.connectChildToFamily(body);

    return successResponse({
      message: 'Child connected to family!!!',
    });
  }

  @Post('school/switch-user-school')
  @ApiBody({
    type: SwitchUserSchoolDto,
    description: 'Moves a little user from one school to another school',
  })
  @ApiResponse({
    type: SwitchUserSchoolResponse,
  })
  async switchUserSchool(
    @Body() body: SwitchUserSchoolDto,
  ): Promise<StandardResponseDto<SwitchUserSchoolResponse>> {
    await this.onboardService.changeStudentSchool({
      ...body,
      changeWalletOrg: false,
    });

    return successResponse({
      message: 'Little user moved to a new school!!!',
    });
  }

  @ApiResponse({
    type: FamilyInfoResponse,
  })
  @Get('family/info-no-little/:familyId')
  async getFamilyInfo2(
    @Param('familyId') familyId: string,
  ): Promise<StandardResponseDto<FamilyInfoResponse>> {
    const card = await this.littleService.getLittleFamilyInfo4(familyId);
    return successResponse(card);
  }

  @Post('open/onboard/find-parent/add')
  @ApiBody({
    type: CheckParentOnLittleDto,
  })
  @ApiOperation({
    description:
      'An endpoint to check if a parent is on little, if no, it adds the parent to little',
  })
  async addParentIfUserExists(@Body() data: CheckParentOnLittleDto) {
    const response = await this.onboardService.checkAndAddIfParentIsNotOnLittle(
      data,
    );
    return successResponse(response);
  }

  @Post('open/onboard/find-parent/send-otp')
  @ApiBody({
    type: CheckParentOnLittleDto,
  })
  @ApiOperation({
    description:
      'An endpoint to check if the parent is on little, if yes it sends an otp for them to set a password',
  })
  async findParentAndSendPasswordReset(@Body() data: CheckParentOnLittleDto) {
    const response =
      await this.onboardService.checkIfParentIsOnLittleAndSendOtp(data);
    return successResponse(response);
  }

  @Post('open/onboard/parent')
  @ApiBody({
    type: OpenOnboardParentOnLittleDto,
  })
  @ApiResponse({
    type: OpenOnboardParentOnLittleResponseDto,
  })
  @ApiOperation({
    description: 'An open endpoint onboard parent on little',
  })
  async openOnboardParent(@Body() data: OpenOnboardParentOnLittleDto) {
    try {
      const response = await this.onboardService.openOnboardParent(data);
      return successResponse(response);
    } catch (e) {
      console.log(e);
      throw e;
    }
  }

  @Post('open/onboard/child')
  @ApiBody({
    type: OpenOnboardChildOnLittleDto,
  })
  @ApiResponse({
    type: OpenOnboardChildOnLittleResponseDto,
  })
  @ApiOperation({
    description: 'An open endpoint onboard child on little',
  })
  async openOnboardChild(@Body() data: OpenOnboardChildOnLittleDto) {
    const response = await this.onboardService.openOnboardChildOnLittle(data);
    return successResponse(response);
  }

  @ApiResponse({
    type: LittleChildInfoSingleDto,
    isArray: true,
  })
  @Get('child-cards/:ownerId')
  @ApiParam({
    type: String,
    name: 'ownerId',
  })
  async getLittleChildCards(@Param('ownerId') ownerId: string) {
    const card = await this.littleService.getLittleChildCards(ownerId);
    return successResponse(card);
  }

  @Get('/virtual-balance/aggregate')
  async sumVirtualWalletBalances(
    @Query() query: LittleAppAggregateWalletBalanceQueryDto,
  ) {
    const resp = await this.walletService.sumWalletBalances(query);

    return resp;
  }

  @ApiParam({
    type: String,
    name: 'organizationId',
  })
  @ApiResponse({
    type: [LittleAccessLocationResponse],
  })
  @Get('/access-locations/:organizationId')
  async getAccesLocations(@Param('organizationId') businessId: string) {
    const accessLocations = await this.accessLocationService.getAccessLocations(
      businessId,
    );

    return successResponse(accessLocations);
  }

  @Post('attendance/create/')
  @ApiBody({
    type: CreateLittleAppAttendanceDTO,
  })
  @ApiResponse({
    type: CreateLittleAppAttendanceResponseDTO,
  })
  @ApiOperation({
    description: 'An endpoint to create attendance on little',
  })
  async createAttendance(@Body() data: CreateLittleAppAttendanceDTO) {
    const response = await this.littleService.checkInCheckout(data);
    return successResponse(response);
  }

  @Get('open/child/transaction-limit/:walletId')
  @ApiResponse({
    type: OpenChildCardTransactionLimitResponseDto,
  })
  @ApiOperation({
    description: 'An open endpoint onboard child on little',
  })
  async getChildTransactionLimit(@Param('walletId') walletId: string) {
    const response = await this.littleService.getLittleCardLimit({
      walletId,
    });
    return successResponse(response);
  }

  @Post('/open/card/payment')
  @ApiBody({
    type: ChargeLittleCardPaymentDto,
    description: 'Charge card replacement, NFC, ID card, New card',
  })
  @ApiOperation({
    description:
      'Charges for card payment. Eg. Replacement, ID Card, New Card, NFC Card',
  })
  @ApiConsumes('application/json', 'multipart/form-data')
  async requestCardPayment(@Body() body: ChargeLittleCardPaymentDto) {
    const response = await this.littleService.requestCardPayment(body);
    return successResponse(response);
  }

  @Post('/assign-wallet-to-little-user')
  @ApiBody({
    type: AssignWalletToLittleUserDto,
    description: 'Assigns a core wallet to a little user',
  })
  @ApiOperation({
    description: 'Assigns a core wallet to a little user',
  })
  @ApiConsumes('application/json', 'multipart/form-data')
  async assignWalletToLittleUser(@Body() body: AssignWalletToLittleUserDto) {
    const response = await this.littleService.assignWalletToLittleUser(body);
    return successResponse(response);
  }

  @Post('open/onboard/staff')
  @ApiBody({
    type: OnboardStaffOnLittleDto,
    description: 'Onboard staff on the little app',
  })
  @ApiResponse({
    type: OnboardStaffOnLittleResponse,
  })
  async onboardStaffOnLittle(
    @Body() body: OnboardStaffOnLittleDto,
  ): Promise<StandardResponseDto<OnboardStaffOnLittleResponse>> {
    const resp = await this.onboardService.onboardStaffOnLittle(body);

    return successResponse(resp);
  }

  @Post('/card/payment/staff')
  @ApiBody({
    type: CreateStaffCardPaymentDto,
    description: 'Charge card replacement - ID card - New card',
  })
  @ApiOperation({
    description:
      'Charges for card payment. Eg. Replacement, ID Card, New Card, NFC Card',
  })
  @ApiConsumes('application/json')
  async createLittleStaffCardPayment(@Body() body: CreateStaffCardPaymentDto) {
    const response = await this.walletService.createLittleStaffCardPayment(body);
    return successResponse(response);
  }

  @Post('card/connect-to-staff')
  @ApiBody({
    type: ConnectCardToLittleUserDto,
    description: 'Connect / Link card to a staff on little',
  })
  @ApiResponse({
    type: ConnectCardToLittleUserResponse,
  })
  async connectCardToStaff(
    @Body() body: ConnectCardToLittleUserDto,
  ): Promise<StandardResponseDto<ConnectCardToLittleUserResponse>> {
    await this.cardService.connectCardToStaff(body);

    return successResponse({
      message: 'Card linked to child',
    });
  }

  @Get('/list/requests/card-replacement')
  async listCardReplacementRequests(@Query() query: PaginationQueryDto) {
    const queryInput = HttpResourceQuery.extractQuery(query);
    const response = await this.walletService.listLittleReplacementCardRequests({
      queryInput,
    });
    return response;
  }

  @Delete('/card/replacement/request/:requestId')
  @ApiParam({
    type: String,
    name: 'requestId',
  })
  async deleteCardReplacementRequest(
    @Param('requestId') requestId: string,
  ) {
    const response = await this.walletService.deleteLittleReplacementCardRequest(requestId);
    return successResponse(response, {
      message: 'Card replacement request deleted',
    });
  }

  @Put('/card/replacement/request/:requestId')
  @ApiParam({
    type: String,
    name: 'requestId',
  })
  @ApiBody({
    type: UpdateLittleCardReplacementStatusDto,
  })
  async updateCardReplacementRequest(
    @Param('requestId') requestId: string,
    @Body() body: UpdateLittleCardReplacementStatusDto,
  ) {
    const response = await this.walletService.updateLittleReplacementCardRequest(
      requestId,
      body,
    );
    return successResponse(response, {
      message: 'Card replacement request updated',
    });
  }

  @Get('/list/requests/new-card')
  async listNewCardRequests(@Query() query: PaginationQueryDto) {
    const queryInput = HttpResourceQuery.extractQuery(query);
    const response = await this.walletService.listLittleNewCardRequests({
      queryInput,
    });
    return response;
  }

  @Delete('/card/new/request/:requestId')
  @ApiParam({
    type: String,
    name: 'requestId',
  })
  async deleteLittleNewCardRequest(
    @Param('requestId') requestId: string,
  ) {
    const response = await this.walletService.deleteLittleNewCardRequest(requestId);
    return successResponse(response, {
      message: 'New card request deleted',
    });
  }

  @Put('/card/new/request/:requestId')
  @ApiParam({
    type: String,
    name: 'requestId',
  })
  @ApiBody({
    type: UpdateLittleNewCardDto,
  })
  async updateLittleNewCardRequest(
    @Param('requestId') requestId: string,
    @Body() body: UpdateLittleNewCardDto,
  ) {
    const response = await this.walletService.updateLittleNewCardRequest(
      requestId,
      body,
    );
    return successResponse(response, {
      message: 'New card request updated',
    });
  }

  @Get('/card/new-request/request-payment/:childWalletId')
  @ApiParam({
    type: String,
    name: 'childWalletId',
  })
  async requestNewCardPayment(
    @Param('childWalletId') childWalletId: string,
  ) {
    const response = await this.walletService.littleCardNewSinglePaymentQuery({
      childWalletId,
    });
    return successResponse(response, {
      message: 'New card payment request initiated',
    });
  }

  @Get('/open/card/request-jobs/re-run')
  @ApiOperation({
    summary: 'Re-run card payment job',
  })
  async manuallyRunCardPaymentJob() {
    const response = await this.walletService.littleCardNewPaymentJob();
    return successResponse(response, {
      message: 'Card request execution initiated',
    });
  }

  @Get('/open/:organizationId/payment-links')
  @ApiParam({
    type: String,
    name: 'organizationId',
  })
  @ApiOperation({
    summary: 'List payment links for an organization',
  })
  async listLittleOrgPaymentLinks(@Param('organizationId') organizationId: string, @Query() query: PaginationQueryDto) {
    const queryInput = HttpResourceQuery.extractQuery(query);
    const response = await this.littleService.listLittleOrgPaymentLinks({
      queryInput,
      littleOrgId: organizationId,
    });
    return response;
  }

  @Get('/open/payment-links/products')
  @ApiOperation({
    summary: 'List products for a payment link',
  })
  async listLittlePaymentLinkProducts(@Query() query: FetchSchoolPaymentLinkProductsDto) {
    const queryInput = HttpResourceQuery.extractQuery(query);
    const response = await this.littleService.listLittlePaymentLinkProducts({
      queryInput,
      paymentLinkId: query.paymentLinkId,
      isMandatory: query.isMandatory,
    });
    return response;
  }

  @Post('/open/payment-links/order/create')
  @ApiBody({
    type: CreatePaymentLinkOrderDto,
  })
  @ApiOperation({
    summary: 'Create an order for a payment link',
  })
  async createPaymentLinkOrder(@Body() body: CreatePaymentLinkOrderDto) {
    const response = await this.littleService.createLittlePaymentLinkOrder(body);
    return successResponse(response);
  }

  @Post('/open/payment-links/order/pay')
  @ApiBody({
    type: ChargeLittlePaymentLinkOrderDto,
  })
  @ApiOperation({
    summary: 'Pay for a payment link order with a little wallet ID',
  })
  async payLittlePaymentLinkOrder(@Body() body: ChargeLittlePaymentLinkOrderDto) {
    const response = await this.littleService.payLittlePaymentLinkOrder(body);
    return successResponse(response);
  }

  @Get('/open/student-information/:registrationNumber')
  @ApiParam({
    type: String,
    name:'registrationNumber',
  })
  @ApiOperation({
    summary: 'Get student information with a registration number',
  })
  async getStudentInformationByRegistrationNumber(
    @Param('registrationNumber') registrationNumber: string,
  ) {
    const response = await this.littleService.getStudentRecordByRegNumber({
      studentRegNumber: registrationNumber,
    });
    return successResponse(response);
  }

  @Post('/update/little-user-info')
  @ApiBody({
    type: UpdateChildOrParentOnLittleDto,
    description: 'Update child or parent information on little',
  })
  @ApiOperation({
    summary: 'Update child or parent information on little',
  })
  @ApiConsumes('application/json', 'multipart/form-data')
  async updateLittleUserInfo(@Body() body: UpdateChildOrParentOnLittleDto) {
    const response = await this.littleService.updateLittleChildOrParentInfo(body);
    return successResponse(response);
  }

  // @Get('/test/noco-db/:littleUserId')
  // @ApiParam({
  //   type: String,
  //   name: 'littleUserId',
  // })
  // @ApiOperation({
  //   summary: 'Test noco db payment',
  // })
  // async testNocoDb(@Param() param: { littleUserId: string }) {
  //   const response = await this.walletService.testNocodb(param);
  //   return successResponse(response);
  // }
}
