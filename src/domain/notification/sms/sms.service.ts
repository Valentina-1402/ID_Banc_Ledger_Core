import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios, { AxiosInstance } from 'axios';

@Injectable()
export class SmsService {
  private apiKey: string;
  private apiSecret: string;
  private client: AxiosInstance;

  constructor(private readonly configService: ConfigService) {
    this.apiKey =
      this.configService.get('SMS_API_KEY') ||
      'TLYzumfPtY4oUcLTi7GVkhevoG7ZJTqs0rfqkR3aGbesiqd6SX30XvGyeAgVK7';
    this.apiSecret =
      this.configService.get('SMS_API_SECRET') ||
      'tsk_c9h165af3ed8cd3e787370uv8e';
    this.client = axios.create({
      baseURL: 'https://api.ng.termii.com/api',
      auth: {
        username: this.apiKey,
        password: this.apiSecret,
      },
    });
  }

  async sendSms(
    phoneNumber: string,
    message: string,
    sender: string,
  ): Promise<boolean> {
    this.client
      .post('/sms/send', {
        from: sender,
        to: phoneNumber,
        sms: message,
        type: 'plain',
        api_key: this.apiKey,
        channel: 'generic',
      })
      .then((res) => {
        console.log(res.data);
      })
      .catch((err) => {
        console.log(err.response.data);
      });
    return true;
  }
}
