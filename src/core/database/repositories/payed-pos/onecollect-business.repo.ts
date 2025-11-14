import PayedOneCollectBusinessModel from '../../models/payed-pos-onecollect-business.model';
import { ModelRepository } from '../repository';

export class PayedOnecollectBusinessRepository extends ModelRepository<PayedOneCollectBusinessModel> {
  constructor() {
    super(
      PayedOneCollectBusinessModel.name,
      PayedOneCollectBusinessModel.tableName,
    );
    this.initFields(PayedOneCollectBusinessModel);
  }
}
