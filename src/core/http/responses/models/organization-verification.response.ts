import { ApiProperty } from '@nestjs/swagger';

export class Contacts {
  @ApiProperty({ type: [String], required: true })
  email: string[];

  @ApiProperty({ type: [String], required: true })
  phone: string[];
}

export class CompanyContactPerson {
  @ApiProperty({ type: String, required: true })
  parentId: null;

  @ApiProperty({ type: Contacts, required: true })
  contacts: Contacts;

  @ApiProperty({ type: String, required: true })
  name: string;
}

export class Affiliate {
  @ApiProperty({ type: String, required: true })
  name: string;

  @ApiProperty({ type: String, required: true })
  brandName: null;

  @ApiProperty({ type: String, required: true })
  shortName: null;

  @ApiProperty({ type: String, required: true })
  companyNumber: string;

  @ApiProperty({ type: String, required: true })
  countryCode: string;
}

export class KeyPersonnel {
  @ApiProperty({ type: String, required: true })
  name: string;

  @ApiProperty({ type: String, required: true })
  designation: string;

  @ApiProperty({ type: String, required: true })
  appointedOn: Date;

  @ApiProperty({ type: String, required: true })
  resignedOn: Date;

  @ApiProperty({ type: String, required: true })
  sharesType: null;

  @ApiProperty({ type: String, required: true })
  sharesValue: null;

  @ApiProperty({ type: String, required: true })
  sharesCount: null;

  @ApiProperty({ type: String, required: true })
  occupation: string;

  @ApiProperty({ type: String, required: true })
  nationality: string;

  @ApiProperty({ type: String, required: true })
  birthYear: string;

  @ApiProperty({ type: String, required: true })
  birthMonth: string;

  @ApiProperty({ type: String, required: true })
  birthDate: string;

  @ApiProperty({ type: String, required: true })
  address: string;

  @ApiProperty({ type: String, required: true })
  countryOfResidence: null;

  @ApiProperty({ type: String, required: true })
  number: string;

  @ApiProperty({ type: String, required: true })
  isForeign: null;

  @ApiProperty({ type: String, required: true })
  documentType: null;

  @ApiProperty({ type: String, required: true })
  documentIssuedOn: null;

  @ApiProperty({ type: String, required: true })
  documentIssuedBy: null;

  @ApiProperty({ type: String, required: true })
  documentNumber: string;

  @ApiProperty({ type: String, required: true })
  email: string;

  @ApiProperty({ type: String, required: true })
  phone: string;

  @ApiProperty({ type: [Affiliate], required: true })
  companies: Affiliate[];
}

export class Activity {
  @ApiProperty({ type: String, required: true })
  activity: string;

  @ApiProperty({ type: String, required: true })
  type: string;
}

export class LegalEntityIdentifierRegister {
  @ApiProperty({ type: String, required: true })
  leiCode: string;

  @ApiProperty({ type: String, required: true })
  legalName: string;

  @ApiProperty({ type: String, required: true })
  legalAddressFirstAddressLine: string;

  @ApiProperty({ type: String, required: true })
  legalAddressAdditionalAddressLine1: string;

  @ApiProperty({ type: String, required: true })
  legalAddressAdditionalAddressLine2: string;

  @ApiProperty({ type: String, required: true })
  legalAddressAdditionalAddressLine3: string;

  @ApiProperty({ type: String, required: true })
  legalAddressCity: string;

  @ApiProperty({ type: String, required: true })
  legalAddressRegion: string;

  @ApiProperty({ type: String, required: true })
  legalAddressCountry: string;

  @ApiProperty({ type: String, required: true })
  legalAddressPostalCode: string;

  @ApiProperty({ type: String, required: true })
  registrationAuthorityID: string;

  @ApiProperty({ type: String, required: true })
  registrationAuthorityEntityID: string;

  @ApiProperty({ type: String, required: true })
  legalJurisdiction: string;

  @ApiProperty({ type: String, required: true })
  entityCategory: string;

  @ApiProperty({ type: String, required: true })
  registrationInitialRegistrationDate: Date;

  @ApiProperty({ type: String, required: true })
  registrationLastUpdateDate: Date;

  @ApiProperty({ type: String, required: true })
  registrationNextRenewalDate: Date;

  @ApiProperty({ type: String, required: true })
  registrationManagingLOU: string;

  @ApiProperty({ type: String, required: true })
  registrationValidationSources: string;

  @ApiProperty({ type: String, required: true })
  validationAuthorityID: string;

  @ApiProperty({ type: String, required: true })
  validationAuthorityEntityID: string;

  @ApiProperty({ type: String, required: true })
  entityStatus: string;

  @ApiProperty({ type: String, required: true })
  status: string;
}

export class FormerName {
  @ApiProperty({ type: String, required: true })
  from: Date;

  @ApiProperty({ type: String, required: true })
  to: Date;

  @ApiProperty({ type: String, required: true })
  name: string;

  @ApiProperty({ type: String, required: true })
  _id: string;
}

export class CentralIndexKeyRegister {
  @ApiProperty({ type: String, required: true })
  cik: string;

  @ApiProperty({ type: String, required: true })
  entityType: string;

  @ApiProperty({ type: String, required: true })
  sic: string;

  @ApiProperty({ type: String, required: true })
  sicDescription: string;

  @ApiProperty({ type: String, required: true })
  name: string;

  @ApiProperty({ type: String, required: true })
  ein: string;

  @ApiProperty({ type: String, required: true })
  description: string;

  @ApiProperty({ type: String, required: true })
  website: string;

  @ApiProperty({ type: String, required: true })
  investorWebsite: string;

  @ApiProperty({ type: [String], required: true })
  tickers: string[];

  @ApiProperty({ type: String, required: true })
  stateOfIncorporation: string;

  @ApiProperty({ type: String, required: true })
  businessAddressStreet1: string;

  @ApiProperty({ type: String, required: true })
  mailingAddressCity: string;

  @ApiProperty({ type: String, required: true })
  businessAddressStreet2: null;

  @ApiProperty({ type: String, required: true })
  businessAddressCity: string;

  @ApiProperty({ type: String, required: true })
  businessAddressStateOrCountry: string;

  @ApiProperty({ type: String, required: true })
  businessAddressZipCode: string;

  @ApiProperty({ type: String, required: true })
  businessAddressStateOrCountryDescription: string;

  @ApiProperty({ type: String, required: true })
  phone: string;

  @ApiProperty({ type: String, required: true })
  _id: string;

  @ApiProperty({ type: [FormerName], required: true })
  formerNames: FormerName[];
}

export class Filing {
  @ApiProperty({ type: String, required: true })
  date: Date;

  @ApiProperty({ type: String, required: true })
  name: string;

  @ApiProperty({ type: String, required: true })
  type: string;

  @ApiProperty({ type: String, required: true })
  status: null;
}

export class RequestedBy {
  @ApiProperty({ type: String, required: true })
  firstName: string;

  @ApiProperty({ type: String, required: true })
  lastName: string;

  @ApiProperty({ type: String, required: true })
  middleName: string;

  @ApiProperty({ type: String, required: true })
  id: string;
}

export class VerifyCompanyRCResponse {
  @ApiProperty({ type: String, required: true })
  parentId: null;

  @ApiProperty({ type: String, required: true })
  name: string;

  @ApiProperty({ type: String, required: true })
  registrationNumber: string;

  @ApiProperty({ type: String, required: true })
  registryNumber: string;

  @ApiProperty({ type: String, required: true })
  vatNumber: string;

  @ApiProperty({ type: String, required: true })
  registrationDate: Date;

  @ApiProperty({ type: String, required: true })
  dateDisolved: Date;

  @ApiProperty({ type: String, required: true })
  email: string;

  @ApiProperty({ type: String, required: true })
  phone: string;

  @ApiProperty({ type: String, required: true })
  typeOfEntity: string;

  @ApiProperty({ type: String, required: true })
  activity: null;

  @ApiProperty({ type: String, required: true })
  address: string;

  @ApiProperty({ type: String, required: true })
  branchAddress: null;

  @ApiProperty({ type: String, required: true })
  headOfficeAddress: null;

  @ApiProperty({ type: String, required: true })
  status: string;

  @ApiProperty({ type: String, required: true })
  companyStatus: string;

  @ApiProperty({ type: Boolean, required: true })
  isConsent: boolean;

  @ApiProperty({ type: String, required: true })
  lastUpdatedAt: Date;

  @ApiProperty({ type: String, required: true })
  paidShareCapital: null;

  @ApiProperty({ type: String, required: true })
  subscribedShareCapital: null;

  @ApiProperty({ type: String, required: true })
  sharesValue: null;

  @ApiProperty({ type: String, required: true })
  activityDescription: null;

  @ApiProperty({ type: String, required: true })
  sharesIssued: null;

  @ApiProperty({ type: String, required: true })
  parentCountry: string;

  @ApiProperty({ type: [CompanyContactPerson], required: true })
  companyContactPersons: CompanyContactPerson[];

  @ApiProperty({ type: String, required: true })
  country: string;

  @ApiProperty({ type: String, required: true })
  countryCode: string;

  @ApiProperty({ type: [KeyPersonnel], required: true })
  keyPersonnel: KeyPersonnel[];

  @ApiProperty({ type: [Activity], required: true })
  activities: Activity[];

  @ApiProperty({ type: [LegalEntityIdentifierRegister], required: true })
  legalEntityIdentifierRegister: LegalEntityIdentifierRegister[];

  @ApiProperty({ type: [CentralIndexKeyRegister], required: true })
  centralIndexKeyRegister: CentralIndexKeyRegister[];

  @ApiProperty({ type: [Filing], required: true })
  filings: Filing[];

  @ApiProperty({ type: String, required: true })
  createdAt: Date;

  @ApiProperty({ type: String, required: true })
  lastModifiedAt: Date;

  @ApiProperty({ type: [Affiliate], required: true })
  affiliates: Affiliate[];

  @ApiProperty({ type: String, required: true })
  businessId: string;

  @ApiProperty({ type: String, required: true })
  type: string;

  @ApiProperty({ type: String, required: true })
  requestedAt: Date;

  @ApiProperty({ type: String, required: true })
  requestedById: string;

  @ApiProperty({ type: String, required: true })
  searchTerm: string;

  @ApiProperty({ type: String, required: true })
  _createdAt: string;

  @ApiProperty({ type: String, required: true })
  _lastModifiedAt: string;

  @ApiProperty({ type: String, required: true })
  id: string;

  @ApiProperty({ type: RequestedBy, required: true })
  requestedBy: RequestedBy;
}
