import {
  Body,
  Controller,
  Post,
  UseFilters,
  Request,
  Get,
  Param,
  Query,
} from '@nestjs/common';
import { CardsService } from './cards.service';
import { CardStatus, ICard } from 'src/core/types/enums/cards.enums';
import {
  AppCardSchemeInfoDto,
  BlockCardDTO,
  CardResponseDto,
  CreateCardDto,
  CreateNfcCardDto,
  UserNfcCardInfo,
} from './dtos';
import {
  ApiBearerAuth,
  ApiBasicAuth,
  ApiTags,
  ApiBody,
  ApiResponse,
  ApiParam,
  ApiOperation,
} from '@nestjs/swagger';
import { BaseAppExceptionsFilter } from 'src/core/exceptions';
import { RequestWithAuthUser } from 'src/core/types/models/auth.representation';
import {
  StandardResponseDto,
  successResponse,
} from 'src/core/http/responses/common.response';
import CardsModel from 'src/core/database/models/cards.model';
import { NfcCardsService } from './nfc.service';
import NfcCardsModel from 'src/core/database/models/nfc-cards.model';
import {
  HttpResourceQuery,
  PaginationQueryDto,
} from 'src/core/utils/paginator/query-dto';

@Controller('cards')
@ApiBearerAuth()
@ApiBasicAuth()
@ApiTags('cards')
@UseFilters(BaseAppExceptionsFilter)
export class CardsController {
  constructor(
    private readonly cardsService: CardsService,
    private readonly nfcCardService: NfcCardsService,
  ) {}

  @Post()
  @ApiBody({
    type: CreateCardDto,
  })
  @ApiResponse({
    status: 201,
    description: 'The card has been successfully created.',
    type: CardResponseDto,
  })
  async createCard(
    @Request() req: RequestWithAuthUser,
    @Body() createCardDto: CreateCardDto,
  ): Promise<StandardResponseDto<ICard | undefined>> {
    const card = await this.cardsService.createCard({
      ...createCardDto,
      userId: req.user.userId,
    });
    return successResponse(card);
  }

  @Post('nfc')
  @ApiBody({
    type: CreateNfcCardDto,
  })
  @ApiResponse({
    status: 201,
    description: 'The card has been successfully created.',
    type: CardResponseDto,
  })
  async createNfcCard(
    @Request() req: RequestWithAuthUser,
    @Body() createCardDto: CreateNfcCardDto,
  ): Promise<StandardResponseDto<NfcCardsModel | undefined>> {
    const card = await this.nfcCardService.createCard({
      ...createCardDto,
    });
    return successResponse(card);
  }

  @Get('')
  @ApiResponse({
    status: 200,
    description: 'The cards have been successfully retrieved.',
    type: [CardResponseDto],
  })
  async getUserCards(
    @Request() req: RequestWithAuthUser,
  ): Promise<StandardResponseDto<ICard[]>> {
    const cards = await this.cardsService.getUserCards(req.user.userId);
    return successResponse(cards);
  }

  @Get('nfc')
  @ApiResponse({
    status: 200,
    description: 'The cards have been successfully retrieved.',
    type: [CardResponseDto],
  })
  async getUserNfcCards(
    @Request() req: RequestWithAuthUser,
  ): Promise<StandardResponseDto<NfcCardsModel[]>> {
    const cards = await this.nfcCardService.getUserCards(req.user.userId);
    return successResponse(cards);
  }

  @Get('nfc/list-unassigned')
  async listTransactionsByOrganizationId(@Query() query: PaginationQueryDto) {
    const queryInput = HttpResourceQuery.extractQuery(query);
    const mergedInput = HttpResourceQuery.mergeQueryFilter(queryInput, {
      status: CardStatus.UNASSIGNED,
    });
    const resp = await this.nfcCardService.listAllNfcCards({
      queryInput: mergedInput,
    });
    return resp;
  }

  @Get(':id')
  @ApiResponse({
    status: 200,
    description: 'The card have been successfully retrieved.',
    type: [CardResponseDto],
  })
  async getUserCard(
    @Param('id') id: string,
    @Request() req: RequestWithAuthUser,
  ): Promise<StandardResponseDto<CardsModel | null>> {
    const cards = await this.cardsService.getCardById(id, req.user.userId);
    return successResponse(cards);
  }

  @Get('nfc/:id')
  @ApiResponse({
    status: 200,
    description: 'The card have been successfully retrieved.',
    type: [CardResponseDto],
  })
  async getUserNfcCard(
    @Param('id') id: string,
    // @Request() req: RequestWithAuthUser,
  ): Promise<StandardResponseDto<NfcCardsModel | null>> {
    const cards = await this.nfcCardService.getCardById(id);
    return successResponse(cards);
  }

  @Get('nfc-info/list-user-cards/:ownerId')
  @ApiResponse({
    status: 200,
    description: 'List user nfc cards alongside other relevant info',
    type: [UserNfcCardInfo],
  })
  @ApiParam({
    type: String,
    name: 'ownerId',
  })
  async getUserNfcCardsInfo(
    @Param('ownerId') ownerId: string,
  ): Promise<StandardResponseDto<UserNfcCardInfo[]>> {
    const cards = await this.nfcCardService.listUserNfcCards(ownerId);
    return successResponse(cards);
  }

  @Get('nfc-info/unassigned-card-by-pan/:pan')
  @ApiParam({
    name: 'pan',
    type: String,
  })
  @ApiOperation({
    description:
      'This would return the card information if not assigned to a user or wallet.',
  })
  @ApiResponse({
    status: 200,
    description: 'The card have been successfully retrieved.',
    type: [CardResponseDto],
  })
  async getUnassignedCardByPan(@Param('pan') pan: string) {
    const response = await this.nfcCardService.getUnassignedCardByPan(pan);
    return successResponse(response, {
      message: 'The card have been successfully retrieved',
    });
  }

  @Post('/block')
  @ApiBody({
    type: BlockCardDTO,
  })
  async blockCard(
    @Body('cardId') cardId: BlockCardDTO['cardId'],
    @Request() req: RequestWithAuthUser,
  ): Promise<StandardResponseDto<ICard | undefined>> {
    const card = await this.cardsService.blockCard(cardId, req.user.userId);
    return successResponse(card);
  }

  @Post('/nfc/block')
  @ApiBody({
    type: BlockCardDTO,
  })
  async blockNfcCard(
    @Body('cardId') cardId: BlockCardDTO['cardId'],
    @Request() req: RequestWithAuthUser,
  ): Promise<StandardResponseDto<NfcCardsModel | undefined>> {
    const card = await this.nfcCardService.blockCard(cardId, req.user.userId);
    return successResponse(card);
  }

  @Post('/unblock')
  @ApiBody({
    type: BlockCardDTO,
  })
  async unblockCard(
    @Body('cardId') cardId: BlockCardDTO['cardId'],
    @Request() req: RequestWithAuthUser,
  ): Promise<StandardResponseDto<ICard | undefined>> {
    const card = await this.cardsService.unblockCard(cardId, req.user.userId);
    return successResponse(card);
  }

  @Post('/nfc/unblock')
  @ApiBody({
    type: BlockCardDTO,
  })
  async unblockNfcCard(
    @Body('cardId') cardId: BlockCardDTO['cardId'],
    @Request() req: RequestWithAuthUser,
  ): Promise<StandardResponseDto<NfcCardsModel | undefined>> {
    const card = await this.nfcCardService.unblockCard(cardId, req.user.userId);
    return successResponse(card);
  }

  @Get('/card-scheme/info/:cardPan')
  @ApiResponse({
    type: AppCardSchemeInfoDto,
  })
  async getCardSchemeByPan(
    @Param('cardPan') cardPan: string,
  ): Promise<StandardResponseDto<AppCardSchemeInfoDto>> {
    const cardScheme = await this.nfcCardService.getCardSchemeInfo({
      cardPan,
    });

    return successResponse(cardScheme);
  }

  @Get('/verify/card-can-be-charged/:cardPan')
  async verifyCardCharge(
    @Param('cardPan') cardPan: string,
  ) {
    const response = await this.nfcCardService.verifyCardCanBeCharged(cardPan);

    return successResponse(response);
  }
}
