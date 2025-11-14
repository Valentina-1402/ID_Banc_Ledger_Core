import { Inject, Injectable, OnModuleInit, Logger } from '@nestjs/common';
import { APP_REPOSITORIES } from '../../core/constants';
import { USER_TYPE } from '../../core/types/enums';
import { WalletService } from '../wallet/wallet.service';
import { AppException } from '../../core/exceptions';
import { StringUtil } from 'src/core/utils/string-util';
import { UserRepository } from 'src/core/database/repositories/user.repo';

@Injectable()
export class CreateSuperAdmin implements OnModuleInit {
  constructor(
    @Inject(APP_REPOSITORIES.USER) private userRepository: UserRepository,
    private readonly walletService: WalletService,
  ) {}

  logger: Logger = new Logger('Super-Admin Service');

  async onModuleInit() {
    const canCreate = process.env.INIT_SUPER_ADMIN_DEV ?? true;
    if (canCreate === true) {
      let superAdmin = await this.userRepository.findOne({
        where: { type: USER_TYPE.SUPER_ADMIN },
      });
      const { SUPER_ADMIN_EMAIL, SUPER_ADMIN_PASSWORD } = process.env;
      if (!SUPER_ADMIN_EMAIL || !SUPER_ADMIN_PASSWORD)
        throw new Error('no super admin  email or password');
      try {
        if (!superAdmin) {
          superAdmin = await this.userRepository.create({
            emailAddress: SUPER_ADMIN_EMAIL,
            password: SUPER_ADMIN_PASSWORD,
            type: USER_TYPE.SUPER_ADMIN,
            userCode: StringUtil.generateShortUUID(),
          });
        }
        if (!superAdmin) {
          this.logger.log('unable to create super admin!!!');
          throw new AppException('unable to create super admin!!!');
        }
      } catch (e) {
        this.logger.log('super admin not present ' + e.message);
        throw new AppException(e);
      }
    }
  }
}
