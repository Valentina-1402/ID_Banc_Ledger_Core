import { Inject, Injectable } from '@nestjs/common';
import { Op } from 'sequelize';
import { APP_REPOSITORIES } from 'src/core/constants';
import AppModel from 'src/core/database/models/app.model';
import { AppRepository } from 'src/core/database/repositories/app.repo';
import { AppInputException } from 'src/core/exceptions';
import { APP_STATUS } from 'src/core/types/enums';

@Injectable()
export class AppsService {
  constructor(
    @Inject(APP_REPOSITORIES.APP)
    private readonly appRepo: AppRepository,
  ) {}

  async createApp(params: {
    name: string;
    label: string;
    description?: string;
  }): Promise<AppModel> {
    const app = await this.appRepo.findOne({
      where: {
        label: params.label,
      },
    });

    if (app) {
      throw new AppInputException('App with same label already exists');
    }

    const newApp = await this.appRepo.create({
      name: params.name,
      description: params.description,
      status: APP_STATUS.ACTIVE,
      label: params.label,
    });

    return newApp;
  }

  async updateApp(params: {
    appId: string;
    name?: string;
    description?: string;
  }): Promise<AppModel> {
    const app = await this.appRepo.findOne({
      where: {
        id: params.appId,
      },
    });

    if (!app) {
      throw new AppInputException('Invalid App ID');
    }

    if (params.name) {
      app.name = params.name;
    }

    if (params.description) {
      app.description = params.description;
    }

    await app.save();

    return app;
  }

  async deleteApp(params: { appId: string }): Promise<void> {
    const app = await this.appRepo.findOne({
      where: {
        id: params.appId,
      },
    });

    if (!app) {
      throw new AppInputException('Invalid App ID');
    }

    app.status = APP_STATUS.DELETED;

    await app.save();
  }

  async listApps(): Promise<AppModel[]> {
    const apps = await this.appRepo.findAll({
      where: {
        status: {
          [Op.ne]: APP_STATUS.DELETED,
        },
      },
    });

    return apps;
  }

  async getAppById(appId: string): Promise<AppModel> {
    const app = await this.appRepo.findOne({
      where: {
        id: appId,
      },
    });

    if (!app) {
      throw new AppInputException('Invalid App ID');
    }

    if (app.status === APP_STATUS.DELETED) {
      throw new AppInputException('App no longer available!!!');
    }

    return app;
  }

  async getAppByLabel(appLabel: string): Promise<AppModel> {
    const app = await this.appRepo.findOne({
      where: {
        label: appLabel,
      },
    });

    if (!app) {
      throw new AppInputException('Invalid App Label');
    }

    if (app.status === APP_STATUS.DELETED) {
      throw new AppInputException('App no longer available!!!');
    }

    return app;
  }
}
