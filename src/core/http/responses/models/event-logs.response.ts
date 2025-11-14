import { ApiProperty } from '@nestjs/swagger';
import { IntegrationEvent } from 'src/domain/notification/event/integration-event.abstract';

export class EventLogResponse {
  @ApiProperty({ required: true, type: String })
  id: string;

  @ApiProperty({ required: true, type: () => IntegrationEvent })
  data: IntegrationEvent;
}
