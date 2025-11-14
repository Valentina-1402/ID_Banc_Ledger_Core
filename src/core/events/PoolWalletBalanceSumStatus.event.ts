import { IntegrationEvent } from 'src/domain/notification/event/integration-event.abstract';

export class PoolWalletBalanceSumStatusEvent extends IntegrationEvent<PoolWalletBalanceSumStatusEvent> {
  currentSum: number;
  progress: string;
  date: string;
}
