import { Controller, Get, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
// import {
//   StandardResponseDto,
//   successResponse,
// } from 'src/core/http/responses/common.response';
import { CardsAdminService } from './cards-admin.service';
// import { CardResponseDto, UploadCardsDto } from 'src/domain/cards/dtos';
// import { PaginationQueryDTO } from 'src/domain/kyc-service/common/pagination';
// import CardsModel from 'src/core/database/models/cards.model';
// import NfcCardsModel from 'src/core/database/models/nfc-cards.model';
import {
  HttpResourceQuery,
  PaginationQueryDto,
} from 'src/core/utils/paginator/query-dto';

@Controller('admin/cards')
@ApiBearerAuth()
@ApiTags('Admin cards')
export class CardsAdminController {
  constructor(private readonly cardsAdminService: CardsAdminService) {}

  // @ApiResponse({
  //   type: [CardResponseDto],
  // })
  // @Get()
  // async getAllCards(@Query() paginationQueryDto: PaginationQueryDTO) {
  //   const cards = await this.cardsAdminService.getAllCards(paginationQueryDto);
  //   return successResponse(cards);
  // }

  // @ApiResponse({
  //   type: [CardResponseDto],
  // })
  // @Get('nfc')
  // async getAllNfcCards(@Query() paginationQueryDto: PaginationQueryDTO) {
  //   const cards = await this.cardsAdminService.getAllNfcCards(
  //     paginationQueryDto,
  //   );
  //   return successResponse(cards);
  // }

  // @ApiResponse({
  //   type: CardResponseDto,
  // })
  // @ApiParam({
  //   name: 'id',
  //   type: String,
  // })
  // @Get('nfc/:id')
  // async getOneNfcCards(@Param('id') id: string) {
  //   const card = await this.cardsAdminService.getNfcCardById(id);
  //   return successResponse(card);
  // }

  // @ApiResponse({
  //   type: CardResponseDto,
  // })
  // @ApiParam({
  //   name: 'id',
  //   type: String,
  // })
  // @Get(':id')
  // async getOneCard(@Param('id') id: string) {
  //   const card = await this.cardsAdminService.getCardById(id);
  //   return successResponse(card);
  // }

  // @Post('upload')
  // @ApiBody({
  //   type: UploadCardsDto,
  // })
  // @ApiResponse({
  //   status: 201,
  //   description: 'The cards have been successfully created.',
  //   type: [CardResponseDto],
  // })
  // async uploadCards(
  //   @Body('cards') cards: UploadCardsDto['cards'],
  // ): Promise<StandardResponseDto<CardsModel[]>> {
  //   const newCards = await this.cardsAdminService.uploadCards(cards);
  //   return successResponse(newCards);
  // }

  // @Post('nfc/upload')
  // @ApiBody({
  //   type: UploadCardsDto,
  // })
  // @ApiResponse({
  //   status: 201,
  //   description: 'The nfc cards have been successfully created.',
  //   type: [CardResponseDto],
  // })
  // async uploadNfcCards(
  //   @Body('cards') cards: UploadCardsDto['cards'],
  // ): Promise<StandardResponseDto<NfcCardsModel[]>> {
  //   const newCards = await this.cardsAdminService.uploadNfcCards(cards);
  //   return successResponse(newCards);
  // }

  @Get('nfc/list-all')
  async listAllNfcCards(@Query() query: PaginationQueryDto) {
    const queryInput = HttpResourceQuery.extractQuery(query);
    const resp = await this.cardsAdminService.listAllNfcCards({
      queryInput,
    });
    return resp;
  }

  @Get('/schemes')
  async listAllCardSchemes() {
    const resp = await this.cardsAdminService.listCardSchemes();
    return resp;
  }
}
