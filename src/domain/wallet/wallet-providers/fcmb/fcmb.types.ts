export type VirtualAccountOpeningReq = {
  requestId: string;
  collectionAccount: string;
  preferredName: string;
  clientId: string;
  external_Name_Validation_Required: boolean;
  productId: number;
};

export type VirtualAccountsRetrievalResponse = {
  description: 'string';
  code: 'string';
  data: string;
};
