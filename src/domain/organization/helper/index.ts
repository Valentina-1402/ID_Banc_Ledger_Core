export const organizationParams = (params: any) => {
  return params.registrationNumber
    ? {
        ...params,
        incorporation: {
          registrationNumber: params.registrationNumber,
        },
      }
    : {
        ...params,
        incorporation: {
          registrationNumber: null,
        },
      };
};
