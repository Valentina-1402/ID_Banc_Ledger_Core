import { Class } from 'src/core/types/types';
import { StringUtil } from 'src/core/utils/string-util';

export abstract class IntegrationEvent<
  TIntegrationEvent extends IntegrationEvent<TIntegrationEvent> = IntegrationEvent<never>,
> {
  readonly _type = StringUtil.pascalToUnderscoredLowerCase(
    this.constructor.name.replace(/Event$/, ''),
  );

  constructor(data: Omit<TIntegrationEvent, keyof IntegrationEvent>) {
    for (const entry of Object.entries(data)) {
      (<Record<string, unknown>>this)[entry[0]] = entry[1];
    }
  }

  static getType(eventClass: Class<IntegrationEvent>): string {
    return StringUtil.pascalToUnderscoredLowerCase(
      eventClass.name.replace(/Event$/, ''),
    );
  }
}
