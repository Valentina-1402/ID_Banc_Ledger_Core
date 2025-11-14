import { createReadStream } from 'fs';
import { StringUtil } from './string.util';
import csvParser from 'csv-parser';
import { Multer } from 'multer';

export class FileUtil {
  static async parseCsv<T>(file: Express.Multer.File): Promise<T[]> {
    const results: Array<T> = [];

    return new Promise((resolve, reject) => {
      createReadStream(file.path)
        .pipe(
          csvParser({
            separator: ',',
            mapHeaders: ({ header }) => StringUtil.returnCamelCase(header),
          }),
        )
        .on('data', (data) => results.push(data))
        .on('error', (error) => {
          reject(error);
        })
        .on('end', () => {
          resolve(results);
        });
    });
  }

  static async getFileContents(filePath: string): Promise<Buffer> {
    const stream = createReadStream(filePath);
    const data: Buffer[] = [];

    return new Promise((resolve, reject) => {
      stream
        .on('data', (chunk: Buffer) => {
          data.push(chunk);
        })
        .on('error', (error) => {
          stream.destroy();
          stream.close();
          reject(error);
        })
        .on('end', () => {
          const finalData: Buffer = Buffer.concat(data);

          stream.destroy();
          stream.close();
          resolve(finalData);
        });
    });
  }
}
