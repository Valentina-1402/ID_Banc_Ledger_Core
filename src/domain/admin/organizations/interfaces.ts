export interface IVerifyCompanyRC {
  success: boolean;
  statusCode: number;
  message: string;
  data: Data;
  links: any[];
}

export interface Data {
  parentId: null;
  name: string;
  registrationNumber: string;
  registryNumber: string;
  vatNumber: string;
  registrationDate: Date;
  dateDisolved: Date;
  email: string;
  phone: string;
  typeOfEntity: string;
  activity: null;
  address: string;
  branchAddress: null;
  headOfficeAddress: null;
  status: string;
  companyStatus: string;
  isConsent: boolean;
  lastUpdatedAt: Date;
  paidShareCapital: null;
  subscribedShareCapital: null;
  sharesValue: null;
  activityDescription: null;
  sharesIssued: null;
  parentCountry: string;
  companyContactPersons: CompanyContactPerson[];
  country: string;
  countryCode: string;
  keyPersonnel: KeyPersonnel[];
  activities: Activity[];
  legalEntityIdentifierRegister: LegalEntityIdentifierRegister[];
  centralIndexKeyRegister: CentralIndexKeyRegister[];
  filings: Filing[];
  createdAt: Date;
  lastModifiedAt: Date;
  affiliates: Affiliate[];
  businessId: string;
  type: string;
  requestedAt: Date;
  requestedById: string;
  searchTerm: string;
  _createdAt: string;
  _lastModifiedAt: string;
  id: string;
  requestedBy: RequestedBy;
}

export interface Activity {
  activity: string;
  type: string;
}

export interface Affiliate {
  name: string;
  brandName: null;
  shortName: null;
  companyNumber: string;
  countryCode: string;
}

export interface CentralIndexKeyRegister {
  cik: string;
  entityType: string;
  sic: string;
  sicDescription: string;
  name: string;
  ein: string;
  description: string;
  website: string;
  investorWebsite: string;
  tickers: string[];
  stateOfIncorporation: string;
  businessAddressStreet1: string;
  mailingAddressCity: string;
  businessAddressStreet2: null;
  businessAddressCity: string;
  businessAddressStateOrCountry: string;
  businessAddressZipCode: string;
  businessAddressStateOrCountryDescription: string;
  phone: string;
  _id: string;
  formerNames: FormerName[];
}

export interface FormerName {
  from: Date;
  to: Date;
  name: string;
  _id: string;
}

export interface CompanyContactPerson {
  contacts: Contacts;
  name: string;
}

export interface Contacts {
  email: string[];
  phone: string[];
}

export interface Filing {
  date: Date;
  name: string;
  type: string;
  status: null;
}

export interface KeyPersonnel {
  name: string;
  designation: string;
  appointedOn: Date;
  resignedOn: Date;
  sharesType: null;
  sharesValue: null;
  sharesCount: null;
  occupation: string;
  nationality: string;
  birthYear: string;
  birthMonth: string;
  birthDate: string;
  address: string;
  countryOfResidence: null;
  number: string;
  isForeign: null;
  documentType: null;
  documentIssuedOn: null;
  documentIssuedBy: null;
  documentNumber: string;
  email: string;
  phone: string;
  companies: Affiliate[];
}

export interface LegalEntityIdentifierRegister {
  leiCode: string;
  legalName: string;
  legalAddressFirstAddressLine: string;
  legalAddressAdditionalAddressLine1: string;
  legalAddressAdditionalAddressLine2: string;
  legalAddressAdditionalAddressLine3: string;
  legalAddressCity: string;
  legalAddressRegion: string;
  legalAddressCountry: string;
  legalAddressPostalCode: string;
  registrationAuthorityID: string;
  registrationAuthorityEntityID: string;
  legalJurisdiction: string;
  entityCategory: string;
  registrationInitialRegistrationDate: Date;
  registrationLastUpdateDate: Date;
  registrationNextRenewalDate: Date;
  registrationManagingLOU: string;
  registrationValidationSources: string;
  validationAuthorityID: string;
  validationAuthorityEntityID: string;
  entityStatus: string;
  status: string;
}

export interface RequestedBy {
  firstName: string;
  lastName: string;
  middleName: string;
  id: string;
}

export interface ShareHolderVerificationResponse {
  success: boolean;
  statusCode: number;
  message: string;
  data: IdentityData;
  links: any[];
}

export interface IdentityData {
  id: string;
  parentId: null;
  status: string;
  reason: null;
  dataValidation: boolean;
  selfieValidation: boolean;
  firstName: string;
  middleName: string;
  lastName: string;
  expiredDate: Date;
  notifyWhenIdExpire: boolean;
  image: string;
  signature: null;
  issuedAt: string;
  issuedDate: Date;
  mobile: null;
  dateOfBirth: string;
  isConsent: boolean;
  idNumber: string;
  businessId: string;
  type: string;
  gender: string;
  requestedAt: Date;
  requestedById: string;
  country: string;
  createdAt: Date;
  lastModifiedAt: Date;
  requestedBy: RequestedBy;
}

export interface RequestedBy {
  firstName: string;
  lastName: string;
  middleName: string;
  id: string;
}
export interface IBvnData {
  id: string;
  parentId: null;
  status: string;
  reason: null;
  dataValidation: boolean;
  selfieValidation: boolean;
  firstName: string;
  middleName: null;
  lastName: string;
  image: string;
  enrollmentBranch: null;
  enrollmentInstitution: null;
  mobile: string;
  dateOfBirth: Date;
  isConsent: boolean;
  idNumber: string;
  shouldRetrivedNin: boolean;
  businessId: string;
  type: string;
  gender: string;
  requestedAt: Date;
  requestedById: string;
  country: string;
  createdAt: Date;
  lastModifiedAt: Date;
  requestedBy: RequestedBy;
}
