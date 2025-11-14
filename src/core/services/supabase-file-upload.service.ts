/* eslint-disable @typescript-eslint/no-explicit-any */
import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createClient, SupabaseClient } from '@supabase/supabase-js';

import { FileUtil } from '../utils/file-utils';

@Injectable()
export class SupabaseFileUploadService {
  private readonly logger = new Logger(SupabaseFileUploadService.name);
  private clientInstance: SupabaseClient;

  constructor(private readonly configService: ConfigService) {
    this.logger.verbose('Getting supabase client...');

    this.clientInstance = createClient(
      this.configService.get('SUPABASE_URL') as string,
      this.configService.get('SUPABASE_KEY') as string,
    );

    this.logger.verbose('Supabase client up and ready');
  }

  async uploadFile(params: {
    bucketName: string;
    contentType: string;
    fileExtension: string;
    filePath: string;
    storagePath: string;
    option?: { download: boolean };
  }): Promise<{ url: string }> {
    const fileContents = await FileUtil.getFileContents(params.filePath);
    const fileName = `${new Date().getTime()}.${params.fileExtension}`;
    const generalBucketName = this.configService.get(
      'SUPABASE_BUCKET_NAME',
    ) as string;

    return new Promise((resolve, reject) => {
      this.clientInstance.storage
        .from(generalBucketName)
        .upload(
          `${params.bucketName}/${params.storagePath}/${fileName}`,
          fileContents,
          {
            contentType: params.contentType,
            upsert: true,
          },
        )
        .then(({ data, error }) => {
          if (data) {
            // this.clientInstance.storage
            //   .from(params.bucketName)
            //   .createSignedUrl(`${params.storagePath}/${fileName}`, 36000)
            //   .then((response) => {
            //     if (response.data) {
            //       resolve({ url: `${response.data.signedUrl}&download` });
            //     }
            //   })
            //   .catch((error) => {
            //     reject(error);
            //   });
            const option: any = {};
            if (params.option && params.option.download) {
              option.download = true;
            }
            const { data: urlData } = this.clientInstance.storage
              .from(generalBucketName)
              .getPublicUrl(
                `${params.bucketName}/${params.storagePath}/${fileName}`,
                option,
              );

            resolve({
              url: urlData.publicUrl,
            });
          } else {
            reject(error);
          }
        })
        .catch((error) => {
          reject(error);
        });
    });
  }

  getClientInstance() {
    return this.clientInstance;
  }
}
