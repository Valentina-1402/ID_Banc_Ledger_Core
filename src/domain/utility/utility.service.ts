/* eslint-disable @typescript-eslint/no-require-imports */
/* eslint-disable @typescript-eslint/no-explicit-any */
import { Inject, Injectable, Logger } from '@nestjs/common';
import { APP_REPOSITORIES } from 'src/core/constants';
import { NfcCardsRepository } from 'src/core/database/repositories/nfc-cards.repo';
import { CardStatus } from 'src/core/types/enums/cards.enums';
import { CardFileUploadDto, PosFileUploadDto } from './dto';
import { OrganizationRepository } from 'src/core/database/repositories/organization.repo';
import { AppInputException } from 'src/core/exceptions';
import { PosTerminalRepository } from 'src/core/database/repositories/pos-terminal.repo';
import { POS_TERMINAL_TYPE } from 'src/core/types/enums/pos.enums';

// eslint-disable-next-line @typescript-eslint/no-var-requires
const converter = require('json-2-csv');
// eslint-disable-next-line @typescript-eslint/no-var-requires
const csvToJson = require('csv-file-to-json');
@Injectable()
export class UtilityService {
  private logger = new Logger(UtilityService.name);
  constructor(
    @Inject(APP_REPOSITORIES.NFC_CARD)
    private readonly nfcCardRepository: NfcCardsRepository,
    @Inject(APP_REPOSITORIES.ORGANIZATION)
    private readonly orgRepository: OrganizationRepository,
    @Inject(APP_REPOSITORIES.POS_TERMINAL)
    private readonly posTerminalRepository: PosTerminalRepository,
  ) {}
  async convertJsonToCsv(file: any): Promise<any> {
    try {
      const inputFilePath = JSON.parse(file.buffer.toString());
      const csv = await converter.json2csv(inputFilePath);

      return csv;
    } catch (error) {
      throw new Error(`Error converting JSON to CSV: ${error.message}`);
    }
  }

  async uploadBlankCards(
    file: Express.Multer.File,
    params: CardFileUploadDto,
  ): Promise<any> {
    try {
      // const inputFilePath = file.path;
      const json = await csvToJson({
        // filePath: inputFilePath,
        // separator: ',',
        data: file.buffer.toString(),
      });

      if (params.organizationId) {
        // check organization
        const orgExists = await this.orgRepository.findByPk(
          params.organizationId,
        );
        if (!orgExists)
          throw new AppInputException('Organization does not exists.');
      }

      setTimeout(async () => {
        this.logger.log('Starting NFC Card upload.');
        for (const card of json) {
          if (card.Pan && card.Pan.trim().length > 1) {
            // check card if uploaded previously
            const cardExists = await this.nfcCardRepository.findOne({
              where: {
                pan: card.Pan,
              },
            });
            if (!cardExists) {
              try {
                const payload: any = {
                  pan: card.Pan,
                  scheme: params.cardScheme ?? '',
                  issuer: params.issuer ?? '',
                  status: CardStatus.UNASSIGNED,
                };
                if (params.organizationId)
                  payload.organizationId = params.organizationId;
                await this.nfcCardRepository.create(payload);
              } catch (e) {
                this.logger.error(
                  `Card upload failed. Reason: ${JSON.stringify(e)}`,
                );
              }
            }
          }
        }
      }, 1000);
    } catch (error) {
      throw new Error(`Error converting CSV to JSON: ${error.message}`);
    }
  }

  async uploadPosTerminals(
    file: Express.Multer.File,
    param: PosFileUploadDto,
  ): Promise<any> {
    try {
      const json = await csvToJson({
        // filePath: inputFilePath,
        // separator: ',',
        data: file.buffer.toString(),
      });
      let n = 0;

      setTimeout(async () => {
        this.logger.log('Starting POS Terminals upload.');
        for (const posTerminal of json) {
          if (
            posTerminal.TerminalId &&
            posTerminal.TerminalId.trim().length > 1
          ) {
            // check terminal if uploaded previously
            const terminalExists = await this.posTerminalRepository.findOne({
              where: {
                terminalId: posTerminal.TerminalId,
              },
            });
            if (!terminalExists) {
              try {
                await this.posTerminalRepository.create({
                  terminalId: posTerminal.TerminalId,
                  terminalType: POS_TERMINAL_TYPE.PHYSICAL,
                  name: posTerminal.Name,
                  serialNumber: posTerminal.SerialNumber,
                });
              } catch (e) {
                this.logger.error(
                  `Terminal upload failed. Reason: ${JSON.stringify(e)}`,
                );
              }
              n += 1;
              console.log('N = ', n);
            }
          }
        }
      }, 1000);
    } catch (error) {
      throw new Error(`Error converting CSV to JSON: ${error.message}`);
    }
  }
}
