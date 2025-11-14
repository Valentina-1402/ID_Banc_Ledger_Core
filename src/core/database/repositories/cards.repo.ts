import CardsModel from '../models/cards.model';
import { ModelRepository } from './repository';

export class CardRepository extends ModelRepository<CardsModel> {
  constructor() {
    super(CardsModel.name, CardsModel.tableName);
    this.initFields(CardsModel);
  }
}
