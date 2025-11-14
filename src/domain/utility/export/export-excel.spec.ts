import { SupabaseFileUploadService } from 'src/core/services/supabase-file-upload.service';
import { SheetMeta, WorkbookUtility } from './workbook.utility';
import { ConfigService } from '@nestjs/config';
import { configDotenv } from 'dotenv';

configDotenv();

const configServiceMock = new ConfigService();
const supabaseFileUploadServiceMock = new SupabaseFileUploadService(
  configServiceMock,
);

describe('createSheet', () => {
  it('should create a new worksheet with the given sheet name', () => {
    const workbookUtility = new WorkbookUtility(supabaseFileUploadServiceMock);
    const meta: SheetMeta = {
      sheetName: 'Sheet1',
    };
    const sheet = workbookUtility.createSheet(meta);
    expect(sheet.name).toBe('Sheet1');
  });

  it('should set the columns of the worksheet if sheetHeader is provided', () => {
    const workbookUtility = new WorkbookUtility(supabaseFileUploadServiceMock);
    const meta: SheetMeta = {
      sheetName: 'Sheet1',
      sheetHeader: [
        { header: 'Column1', key: 'column1' },
        { header: 'Column2', key: 'column2' },
      ],
    };
    const sheet = workbookUtility.createSheet(meta);
    expect(
      sheet.columns.map((cl) => ({ header: cl.header, key: cl.key })),
    ).toEqual(meta.sheetHeader);
  });

  it('should add rows to the worksheet if data is provided', () => {
    const workbookUtility = new WorkbookUtility(supabaseFileUploadServiceMock);
    const meta: SheetMeta = {
      sheetName: 'Sheet1',
    };
    const data: Array<Array<string>> = [
      ['Value1', 'Value2'],
      ['Value3', 'Value4'],
    ];
    const sheet = workbookUtility.createSheet(meta, data);
    console.log(sheet.getRow(1).values, '>>>>>>>');
    expect(sheet.getRow(1).values).toEqual(data[0]);
    expect(sheet.getRow(2).values).toEqual(data[1]);
  });

  it('should throw an error if sheetName is not provided', () => {
    const workbookUtility = new WorkbookUtility(supabaseFileUploadServiceMock);
    const meta: SheetMeta = {
      sheetName: '',
    };
    expect(() => {
      workbookUtility.createSheet(meta);
    }).toThrow("The name can't be empty.");
  });

  it('should throw an error if sheetName is an empty string', () => {
    const workbookUtility = new WorkbookUtility(supabaseFileUploadServiceMock);
    const meta: SheetMeta = {
      sheetName: '',
    };
    expect(() => {
      workbookUtility.createSheet(meta);
    }).toThrow("The name can't be empty.");
  });

  it('should set the columns of the worksheet to an empty array if sheetHeader is provided but empty', () => {
    const workbookUtility = new WorkbookUtility(supabaseFileUploadServiceMock);
    const meta: SheetMeta = {
      sheetName: 'Sheet1',
      sheetHeader: [],
    };
    const sheet = workbookUtility.createSheet(meta);
    expect(sheet.columns).toEqual([]);
  });
});
