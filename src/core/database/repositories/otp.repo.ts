import { ModelRepository } from './repository';
import OtpModel from '../models/otp.model';

export class OtpRepository extends ModelRepository<OtpModel> {
  constructor() {
    super(OtpModel.name, OtpModel.tableName);
    this.initFields(OtpModel);
  }
}
