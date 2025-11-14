import { customAlphabet } from 'nanoid';

export class GeneratorUtil {
  private static readonly nanoid = {
    lead: customAlphabet('ABCDEFGHIJKLMNOPQRSTUVWXYZ', 2),
    trail: customAlphabet('0123456789', 6),
  };

  static eposTerminalId = (): string => {
    return `${this.nanoid.lead()}${this.nanoid.trail()}`;
  };
}
