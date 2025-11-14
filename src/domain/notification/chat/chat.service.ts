import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios, { AxiosInstance } from 'axios';

@Injectable()
export class ChatService {
  private productId: string;
  private phoneId: string;
  private token: string;
  private client: AxiosInstance;
  private logger = new Logger('ChatService');

  constructor(private readonly configService: ConfigService) {
    this.productId =
      this.configService.get('MAYTAPI_PRODUCT_ID') ||
      '23de394d-d357-40db-9025-99a34bfcc67d';
    this.phoneId = this.configService.get('MAYTAPI_PHONE_ID') || '23494';
    this.token =
      this.configService.get('MAYTAPI_TOKEN') ||
      '9bab3149-0562-4242-a924-ef777757161e';
    this.client = axios.create({
      baseURL: `https://api.maytapi.com/api/${this.productId}/${this.phoneId}/`,
      headers: { 'x-maytapi-key': this.token },
    });
  }

  async sendWhatsAppMessage(to: string, message: string) {
    this.client
      .post('/sendMessage', {
        to_number: to,
        type: 'text',
        message,
      })
      .then((res) => {
        console.log(res.data);
        this.logger.log('Whatsapp message sent to ' + to);
      })
      .catch((err) => {
        // this.logger.error(err);
        console.log(err);
      });
  }

  formatMessage(message: string[]): string {
    return message.join('\n');
  }
}
