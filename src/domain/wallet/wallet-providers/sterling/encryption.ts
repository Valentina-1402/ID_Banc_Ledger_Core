import * as crypto from 'crypto';
// eslint-disable-next-line @typescript-eslint/no-var-requires
const pkcs7 = require('pkcs7');

// Pad data using PKCS#7 padding scheme
function padPKCS7(data: Buffer, blockSize: number): Buffer {
  const padding = blockSize - (data.length % blockSize);
  const paddingBuffer = Buffer.alloc(padding, padding);
  return Buffer.concat([data, paddingBuffer]);
}

// Unpad data using PKCS#7 padding scheme
function unpadPKCS7(data: Buffer): Buffer {
  if (data.length === 0) {
    throw new Error('empty input');
  }

  const padding = data[data.length - 1]; // Last byte of the buffer is the padding value
  if (padding > data.length) {
    throw new Error('invalid padding');
  }

  return data.slice(0, data.length - padding);
}

// Encrypt plaintext using AES encryption in CBC mode
export function encryptAES(plaintext: string, key: string, iv: string): string {
  try {
    const keyBytes = Buffer.from(key);
    const ivBytes = Buffer.from(iv);

    const cipher = crypto.createCipheriv('aes-128-cbc', keyBytes, ivBytes);

    // const paddedPlainText = padPKCS7(Buffer.from(plaintext), 16).toString();
    // const paddedPlainText = pkcs7.pad(Buffer.from(plaintext)).toString();

    let encrypted = cipher.update(plaintext, 'utf8', 'hex');
    // let encrypted = cipher.update(paddedPlainText, 'utf8', 'hex');
    encrypted += cipher.final('hex');
    return encrypted;
  } catch (err) {
    console.error(err);
    throw err;
  }
}

// Decrypt ciphertext using AES decryption in CBC mode
export function decryptAES(
  ciphertext: string,
  key: string,
  iv: string,
): string {
  try {
    const keyBytes = Buffer.from(key);
    const ivBytes = Buffer.from(iv);
    const decipher = crypto.createDecipheriv('aes-128-cbc', keyBytes, ivBytes);

    // const strInput = Buffer.from(ciphertext, 'hex').toString('utf8');

    // const cipherTextPadded = unpadPKCS7(Buffer.from(strInput)).toString();
    // const cipherTextPadded = pkcs7
    //   .unpad(Buffer.from(ciphertext, 'hex'))
    //   .toString('hex');

    let decrypted = decipher.update(ciphertext, 'hex', 'utf8');

    // let decrypted = decipher
    //   .setAutoPadding(false)
    //   .update(cipherTextPadded, 'hex', 'utf8');

    // let decrypted = decipher.update(cipherTextPadded, 'hex', 'utf8');
    decrypted += decipher.final('utf8');

    return decrypted;
  } catch (err) {
    console.error(err);
    throw err;
  }
}

// Example usage
// const key = crypto.randomBytes(32); // 256-bit key
// const iv = crypto.randomBytes(16); // 16 bytes IV for AES-256-CBC

// const plaintext = 'Hello, World!';
// const encrypted = encryptAES(plaintext, key, iv);
// console.log('Encrypted:', encrypted);

// const decrypted = decryptAES(encrypted, key, iv);
// console.log('Decrypted:', decrypted);
