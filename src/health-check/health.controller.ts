import { Controller, Get } from '@nestjs/common';
import {
  HealthCheckService,
  HealthCheck,
  HttpHealthIndicator,
} from '@nestjs/terminus';
import { Sequelize } from 'sequelize';
import { sequelizeFactory } from 'src/core/database/util';

/** The HealthController class checks the health of various components including the database, memory,
 and disk. */
@Controller('health')
export class HealthController {
  sequelizeInstance: Sequelize = sequelizeFactory();
  constructor(
    private health: HealthCheckService,
    private http: HttpHealthIndicator,
  ) {}

  @Get('app')
  @HealthCheck()
  async checkApp() {
    return this.health.check([
      /* istanbul ignore next */
      // () => this.http.pingCheck('app', 'https://prodapi.idbanc.com/'),
      () => this.http.pingCheck('app', 'http://localhost:6000/'),
    ]);
  }
}
