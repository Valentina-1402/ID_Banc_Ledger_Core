// original source: https://github.com/9trocode/node_triple_des
import * as crypto from 'crypto';

export class TripleDes {
  encryptionKey: string;
  initVector: string;

  constructor(encryptionKey: string, initVector: string) {
    // this.encryptionKey = this.convertBinString(encryptionKey);
    // this.initVector = this.convertBinString(initVector);

    // this.encryptionKey = Buffer.from(encryptionKey);
    // this.initVector = Buffer.from(initVector);

    this.encryptionKey = this.binaryToAscii(encryptionKey);
    this.initVector = this.binaryToAscii(initVector);
  }
  encrypt(sharedKey: string, plainText: string) {
    try {
      const bufferedKey = Buffer.from(sharedKey, 'utf16le');

      const key = crypto.createHash('md5').update(bufferedKey).digest();
      const newKey = Buffer.concat([key, key.subarray(0, 8)]);
      const IV = Buffer.alloc(8, '\0');

      const cipher = crypto
        .createCipheriv('des-ede3-cbc', newKey, IV)
        .setAutoPadding(true);
      return (
        cipher.update(plainText, 'utf8', 'base64') + cipher.final('base64')
      );
    } catch (err) {
      throw new Error(err);
    }
  }

  decrypt(sharedKey: string, cipherText: string) {
    try {
      const bufferedKey = Buffer.from(sharedKey, 'utf16le');

      const key = crypto.createHash('md5').update(bufferedKey).digest();
      const newKey = Buffer.concat([key, key.subarray(0, 8)]);
      const IV = Buffer.alloc(8, '\0');
      const cipher = crypto
        .createDecipheriv('des-ede3-cbc', newKey, IV)
        .setAutoPadding(true);
      return cipher.update(cipherText, 'base64', 'utf8') + cipher.final('utf8');
    } catch (err) {
      throw new Error(err);
    }
  }

  encryptData(text: string) {
    const cipher = crypto.createCipheriv(
      'des-ede3-cbc',
      this.encryptionKey,
      this.initVector,
    );
    let encrypted = cipher.update(text, 'utf-8', 'base64');
    encrypted += cipher.final('base64');
    return encrypted;
  }

  decryptData(encryptedText: string) {
    const decipher = crypto.createDecipheriv(
      'des-ede3-cbc',
      this.encryptionKey,
      this.initVector,
    );
    let decrypted = decipher.update(encryptedText, 'base64', 'utf-8');
    decrypted += decipher.final('utf-8');
    return decrypted;
  }

  private binaryToAscii(input: string): string {
    let result = '';
    const arr = input.match(/.{1,8}/g);

    if (!arr) {
      return '';
    }

    for (let i = 0; i < arr.length; i++) {
      result += String.fromCharCode(Number(parseInt(arr[i], 2).toString(10)));
    }
    return result;
  }

  private asciiToBinary(input: string) {
    let result = '';
    for (let i = 0; i < input.length; i++) {
      const bin = input[i].charCodeAt(1).toString(2);
      result += Array(8 - bin.length + 1).join('0') + bin;
    }
    return result;
  }
}
