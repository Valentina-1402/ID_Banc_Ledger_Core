import { AppException, AppInputException } from '../exceptions';
import { CountryCode, parsePhoneNumber } from 'libphonenumber-js';
import cryptoRandomString from 'crypto-random-string';
import validator from 'validator';
import * as bcrypt from 'bcryptjs';
import * as crypto from 'crypto';

export class StringUtil {
  static base64Encode(rawValue: string): string {
    return Buffer.from(rawValue).toString('base64');
  }

  static base64Decode(encodedValue: string): string {
    return Buffer.from(encodedValue, 'base64').toString();
  }

  static getAllMatches(regex: RegExp, text: string): string[] {
    if (regex.constructor !== RegExp) {
      throw new AppInputException('not RegExp');
    }

    const res: string[] = [];
    let match: RegExpExecArray | null = null;

    if (regex.global) {
      while ((match = regex.exec(text))) {
        if (match[1]) res.push(match[1]);
      }
    } else {
      if ((match = regex.exec(text))) {
        if (match[1]) res.push(match[1]);
      }
    }

    return res;
  }

  static pascalToUnderscoredLowerCase(value: string): string {
    return value.replace(
      /[A-Z]/g,
      (match, offset) => (offset > 0 ? '_' : '') + match.toLowerCase(),
    );
  }

  static urlEncode(rawValue: string): string {
    return encodeURIComponent(rawValue).replace(/[!'()*]/g, function (c) {
      return '%' + c.charCodeAt(0).toString(16);
    });
  }

  static urlDecode(encodedValue: string): string {
    return decodeURIComponent(encodedValue);
  }

  static isValidPhoneNumber(
    phoneNumber: string,
    countryCode: CountryCode = 'NG',
  ): boolean {
    const number = parsePhoneNumber(phoneNumber, countryCode);

    return number.isValid();
  }

  static normalizeEmail(email: string): string {
    if (!validator.isEmail(email))
      throw new AppInputException('Invalid email address!');

    return <string>validator.normalizeEmail(email);
  }

  static normalizePhoneNumber(
    phoneNumber: string,
    countryCode: CountryCode = 'NG',
  ): string {
    if(!phoneNumber) return ""
    const number = parsePhoneNumber(phoneNumber, countryCode);

    return <string>number.number;
  }

  static parseDateString = (
    dateString: string | undefined,
    failSilently = true,
  ): Date | undefined => {
    try {
      if (!dateString) return;

      const date: Date = new Date(dateString);

      if (isNaN(date.valueOf())) throw new AppException('Invalid date string!');

      return date;
    } catch (e) {
      if (failSilently) return;

      throw e;
    }
  };

  static returnCamelCase(stringValue: string): string {
    return stringValue
      .toLowerCase()
      .replace(/\s(.)/g, function (a) {
        return a.toUpperCase();
      })
      .replace(/\s/g, '')
      .replace(/^(.)/, function (b) {
        return b.toLowerCase();
      });
  }

  static generateShortUUID(): string {
    const uid = cryptoRandomString({ length: 10 });

    return uid;
  }

  static validatePosPin(pin: string): void {
    const onlyContainsNumbers = (str: string) => /^\d+$/.test(str);

    if (pin.length < 4 || pin.length > 4) {
      throw new AppInputException('PIN should be exactly 4 digits!!!');
    }

    if (!onlyContainsNumbers(pin)) {
      throw new AppInputException('PIN should only contain digits!!!');
    }
  }

  static validateAndEncryptPosPin(pin: string): string {
    StringUtil.validatePosPin(pin);
    const hash = bcrypt.hashSync(pin, 10);

    return hash;
  }

  static validateCallbackUrl(callbackUrl: string): void {
    const endpointRegex =
      /(https?:\/\/(?:www\.|(?!www))[a-zA-Z0-9][a-zA-Z0-9-]+[a-zA-Z0-9]\.[^\s]{2,}|www\.[a-zA-Z0-9][a-zA-Z0-9-]+[a-zA-Z0-9]\.[^\s]{2,}|https?:\/\/(?:www\.|(?!www))[a-zA-Z0-9]+\.[^\s]{2,}|www\.[a-zA-Z0-9]+\.[^\s]{2,})/gi;
    const regex = new RegExp(endpointRegex);
    const isValidEndpoint = callbackUrl.match(regex);

    if (!isValidEndpoint) {
      throw new AppInputException('Invalid callback URL!!!');
    }
  }

  static generateAuthApiKey(length: number): string {
    const characters =
      'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let secretKey = '';
    for (let i = 0; i < length; i++) {
      const randomIndex = Math.floor(Math.random() * characters.length);
      secretKey += characters[randomIndex];
    }
    return secretKey;
  }

  static isValidAccountNumber(accountNumber: string | number): boolean {
    // Convert number to string if necessary
    const accountStr = accountNumber.toString();
  
    // Check if the account number has exactly 10 digits and contains only numbers
    const isValid = /^\d{10}$/.test(accountStr);
  
    return isValid;
  }

  static generateRandomDigits(n: number): string {
    if (n <= 0) {
      throw new Error('the number of digits must be positive');
    }

    const cryptoRandomBigInt = function(min: bigint, max: bigint): bigint {
      const range = max - min + BigInt(1);
      const bitsNeeded = Math.ceil(Math.log2(Number(range.toString())));
      const bytesNeeded = Math.ceil(bitsNeeded / 8);
      const mask = (BigInt(1) << BigInt(bitsNeeded)) - BigInt(1);
    
      let randomNumber;
      do {
        const randomBytes = crypto.randomBytes(bytesNeeded);
        randomNumber = BigInt('0x' + randomBytes.toString('hex')) & mask;
      } while (randomNumber > range);
    
      return randomNumber + min;
    }

    let result = '';
    let remainingDigits = n;

    while (remainingDigits > 0) {
      let maxDigits = 18; // Similar logic to Go's max digits a number can have
      if (remainingDigits < maxDigits) {
        maxDigits = remainingDigits;
      }

      // Calculate the range for the random number generation based on maxDigits
      const maxNumber = BigInt('1' + '0'.repeat(maxDigits)) - BigInt(1);
      const minNumber = BigInt('1' + '0'.repeat(maxDigits - 1));

      // Generate a random BigInt in the range [minNumber, maxNumber]
      const randomNumber = cryptoRandomBigInt(minNumber, maxNumber);
      const format = `${randomNumber.toString().padStart(maxDigits, '0')}`;

      result += format;
      remainingDigits -= maxDigits;
    }

    // Ensure the result is exactly n digits (important if the first batch has leading zeros)
    return result.slice(0, n);
  }
  
}
