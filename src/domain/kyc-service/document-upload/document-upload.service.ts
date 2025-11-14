import { Injectable } from '@nestjs/common';
import { DocumentUploadDto } from './dto/create-document-upload.dto';
import { extname } from 'path';
import { SupabaseFileUploadService } from 'src/core/services/supabase-file-upload.service';
import {
  KYC_DOCS_BUCKET_NAME,
  KYC_DOCS_STORAGE_PATH,
} from 'src/core/constants';

@Injectable()
export class DocumentUploadService {
  constructor(
    protected readonly supabaseFileUploadService: SupabaseFileUploadService,
  ) {}

  async uploadFile(documentUploadDto: DocumentUploadDto) {
    const fileExtension = extname(documentUploadDto.file.originalname)
      .split('.')
      .pop() as string;
    const response = await this.supabaseFileUploadService.uploadFile({
      bucketName: KYC_DOCS_BUCKET_NAME,
      contentType: documentUploadDto.file.mimetype,
      fileExtension,
      filePath: documentUploadDto.file.path,
      storagePath: KYC_DOCS_STORAGE_PATH,
    });
    return response.url;
  }

  // async getPublicUrl(path: string) {
  //   const supabaseClient = SupabaseService.getClient();
  //   const { data } = await supabaseClient.storage
  //     .from(this.bucket)
  //     .getPublicUrl(path);
  //   return data.publicUrl;
  // }

  // async downloadDocument(fileName: string) {
  //   const supabaseClient = SupabaseService.getClient();
  //   const { data, error } = await supabaseClient.storage
  //     .from(this.bucket)
  //     .download(`/${fileName}`);
  //   if (error) {
  //     console.log(error);
  //     throw new BadRequestException(error.message);
  //   }
  //   const blob = data;
  //   const buffer = Buffer.from(await blob.arrayBuffer());
  //   return buffer;
  // }
}
