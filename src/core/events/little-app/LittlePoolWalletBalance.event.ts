import { IntegrationEvent } from 'src/domain/notification/event/integration-event.abstract';

export class LittlePoolWalletBalanceEvent extends IntegrationEvent<LittlePoolWalletBalanceEvent> {
  poolWalletBalance: number;
  date: string;
  walletCount: number;
}
