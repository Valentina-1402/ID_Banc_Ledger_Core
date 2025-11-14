import { Injectable } from '@nestjs/common';
import { SupabaseFileUploadService } from 'src/core/services/supabase-file-upload.service';
import { WorkbookUtility } from './workbook.utility';

@Injectable()
export class ExportUtility {
  constructor(
    private readonly supabaseFileUploadService: SupabaseFileUploadService,
  ) {}

  createWorkbook(): WorkbookUtility {
    return new WorkbookUtility(this.supabaseFileUploadService);
  }
}
