import { createReadStream } from 'fs';

export class FileUtil {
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
