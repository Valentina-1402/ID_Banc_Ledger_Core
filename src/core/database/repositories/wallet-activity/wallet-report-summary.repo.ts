import WalletReportSummaryModel from '../../models/wallet-report-summary.model';
import { ModelRepository } from '../repository';

export class WalletReportSummaryRepository extends ModelRepository<WalletReportSummaryModel> {
  constructor() {
    super(WalletReportSummaryModel.name, WalletReportSummaryModel.tableName);
    this.initFields(WalletReportSummaryModel);
  }
}
