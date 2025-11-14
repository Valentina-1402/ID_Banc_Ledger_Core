import { Controller, Get } from '@nestjs/common';

@Controller()
export class WorkerController {
  @Get()
  getWorker(): string {
    return 'Hello worker';
  }
}
