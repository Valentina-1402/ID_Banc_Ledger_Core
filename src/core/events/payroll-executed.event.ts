import { IntegrationEvent } from 'src/domain/notification/event/integration-event.abstract';

export class PayrollExecutedEvent extends IntegrationEvent<PayrollExecutedEvent> {
  id!: string;
  amount!: number;
  employeesCount!: number;
  month!: number;
  organization: {
    bankPartnerId: string;
    category: string;
    id: string;
    name: string;
    ownerEmail: string;
    ownerPhoneNumber: string;
    type: string;
  };
  year: number;
}
