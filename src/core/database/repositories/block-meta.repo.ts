import { ModelRepository } from './repository';
import BlockMetaModel from '../models/block-meta.model';

export class BlockMetaRepository extends ModelRepository<BlockMetaModel> {
  constructor() {
    super(BlockMetaModel.name, BlockMetaModel.tableName);
    this.initFields(BlockMetaModel);
  }
}
