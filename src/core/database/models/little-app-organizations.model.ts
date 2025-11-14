import {
  Column,
  DataType,
  AllowNull,
  ForeignKey,
  Default,
} from 'sequelize-typescript';
import { BaseModel } from '../base-model/base.model';
import { LedgerTable } from '../base-model/custom-decorator';
import OrganizationModel from './organization.model';
import { LITTLE_APP_SCHOOL_ESTIMATED_POPULATION } from 'src/core/types/enums/little.app.enums';

@LedgerTable({
  tableName: 'little_app_organizations',
})
export default class LittleAppOrganizationModel extends BaseModel {
  @ForeignKey(() => OrganizationModel)
  @AllowNull(false)
  @Column({
    type: DataType.UUID,
  })
  organizationId: string;

  @AllowNull(true)
  @Column
  typeOfSchool?: string;

  @Default(LITTLE_APP_SCHOOL_ESTIMATED_POPULATION.SMALL)
  @Column({
    type: DataType.ENUM({
      values: Object.values(LITTLE_APP_SCHOOL_ESTIMATED_POPULATION),
    }),
  })
  estimatedPopulation?: string;

  @AllowNull(true)
  @Column
  slug?: string;
}
