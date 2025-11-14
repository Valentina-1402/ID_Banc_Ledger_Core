import { Inject, Injectable } from '@nestjs/common';
import { APP_REPOSITORIES } from '../../core/constants';
import FormProgressModel from '../../core/database/models/form-progress.model';
import { FormProgressRepository } from '../../core/database/repositories/form-progress.repo';
import { Media } from './dto';

@Injectable()
export class FormProgressService {
  constructor(
    @Inject(APP_REPOSITORIES.FORM_PROGRESS)
    private readonly formProgressRepository: FormProgressRepository,
  ) {}

  async createFormProgress({
    userId,
    organizationId,
    formName,
    progress,
    data,
    media,
  }: {
    userId: string;
    organizationId: string;
    formName: string;
    progress?: number;
    data: JSON;
    media?: Array<Media>;
  }): Promise<FormProgressModel> {
    const existingFormData = await this.formProgressRepository.findOne({
      where: {
        userId,
        formName,
      },
    });
    if (existingFormData) {
      await this.formProgressRepository.destroy({
        where: {
          userId,
          formName,
        },
      });
    }
    const formProgress = await this.formProgressRepository.create({
      userId,
      organizationId,
      formName,
      progress,
      data: JSON.stringify(data, null, 2),
      media: JSON.stringify(media, null, 2),
    });

    return formProgress;
  }

  async getFormProgress({
    userId,
    formName,
  }: {
    userId: string;
    organizationId?: string;
    formName: string;
  }): Promise<FormProgressModel | null> {
    const formProgress = await this.formProgressRepository.findOne({
      where: {
        userId,
        formName,
      },
    });

    return formProgress;
  }

  async deleteFormProgress({
    userId,
    formName,
  }: {
    userId: string;
    organizationId: string;
    formName: string;
  }) {
    await this.formProgressRepository.destroy({
      where: {
        userId,
        formName,
      },
    });
    return true;
  }
}
