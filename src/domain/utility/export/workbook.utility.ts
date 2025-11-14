import Excel from 'exceljs';
import { SupabaseFileUploadService } from 'src/core/services/supabase-file-upload.service';

export interface SheetMeta {
  sheetName: string;
  sheetHeader?: Array<{
    header: string;
    key: string;
    width?: number;
    style?: Excel.Style;
  }>;
  creator?: string;
  lastModifiedBy?: string;
  created?: Date;
}

export class WorkbookUtility {
  workbook: Excel.Workbook;

  constructor(
    private readonly supabaseFileUploadService: SupabaseFileUploadService,
  ) {
    this.workbook = new Excel.Workbook();
  }

  createSheet(meta: SheetMeta, data?: Array<Array<string>>): Excel.Worksheet {
    const sheet = this.workbook.addWorksheet(meta.sheetName);
    if (meta.sheetHeader) sheet.columns = meta.sheetHeader;
    if (data) sheet.addRows(data);
    this.workbook.creator = meta.creator || 'schoolable';
    this.workbook.lastModifiedBy = meta.lastModifiedBy || 'schoolable';
    this.workbook.created = meta.created || new Date();
    this.workbook.modified = new Date();
    return sheet;
  }

  addRow(sheet: Excel.Worksheet, data: Array<string>): void {
    sheet.addRow(data);
    this.workbook.modified = new Date();
  }

  addRows(sheet: Excel.Worksheet, data: Array<Array<string>>): void {
    sheet.addRows(data);
    this.workbook.modified = new Date();
  }

  addWorkSheet(sheetName: string, data: Array<string>): Excel.Worksheet {
    const sheet = this.workbook.addWorksheet(sheetName);
    sheet.addRow(data);
    this.workbook.modified = new Date();
    return sheet;
  }

  async saveWorkbookToExcel(fileName: string): Promise<void> {
    await this.workbook.xlsx.writeFile(fileName);
  }

  async saveWorkbookToBuffer(): Promise<Excel.Buffer> {
    return await this.workbook.xlsx.writeBuffer();
  }

  async saveWorkbookToCSV(filePath: string): Promise<void> {
    return await this.workbook.csv.writeFile(filePath);
  }

  async saveSheetToExcelANdUploadToCloud(
    bucketName: string,
    storagePath: string,
    fileName: string,
  ) {
    const filePath = `./temp/${fileName}.xlsx`;
    const contentType =
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
    return await this.supabaseFileUploadService.uploadFile({
      bucketName,
      contentType,
      fileExtension: 'xlsx',
      filePath,
      storagePath,
    });
  }

  async saveSheetToCSVAndUploadToCloud(
    bucketName: string,
    storagePath: string,
    fileName: string,
  ) {
    const filePath = `./temp/${fileName}.csv`;
    const contentType = 'text/csv';
    return await this.supabaseFileUploadService.uploadFile({
      bucketName,
      contentType,
      fileExtension: 'csv',
      filePath,
      storagePath,
    });
  }
}
