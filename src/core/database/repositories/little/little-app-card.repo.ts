import { ModelRepository } from '../repository';
import LittleNfcCardModel from '../../models/little-app-card.model';

export class LittleNfcCardRepository extends ModelRepository<LittleNfcCardModel> {
  constructor() {
    super(LittleNfcCardModel.name, LittleNfcCardModel.tableName);
    this.initFields(LittleNfcCardModel);
  }
}
