import PayedOneCollectTerminalModel from '../../models/payed-pos-onecollect-terminals.model';
import { ModelRepository } from '../repository';

export class PayedOnecollectTerminalRepository extends ModelRepository<PayedOneCollectTerminalModel> {
  constructor() {
    super(
      PayedOneCollectTerminalModel.name,
      PayedOneCollectTerminalModel.tableName,
    );
    this.initFields(PayedOneCollectTerminalModel);
  }
}
