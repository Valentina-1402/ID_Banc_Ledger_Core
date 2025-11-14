/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
import { Logger } from '@nestjs/common';
import axios from 'axios';
import { QoreIdVerificationTypes } from 'src/domain/wallet/wallet-kyc/qore-id/qore-id.service';

export class NocoDB {
  private logger = new Logger(NocoDB.name);
  private baseUrl = 'https://sheets.schoolablepay.com/api/v2';

  async postCardPayment(
    type: string,
    params: {
      parentPhone: string;
      date: any;
      firstName: string;
      lastName: string;
      school: string;
      comment: string;
      littleUserId: string;
      childWalletId: string;
      schoolId: string;
      familyName: string;
      cardPan: string;
      passport?: string;
      gender?: string;
    },
  ) {
    let payload: any = {};
    const config: any = { path: '' };
    const isReplacement = type.match(/(replacement)/gi);
    if (Array.isArray(isReplacement) && isReplacement?.length > 0) {
      payload = {
        'Name of School': params.school,
        'Child First Name': params.firstName,
        'Child Last Name': params.lastName,
        'Date Replaced': params.date,
        'Parent Phone Number': params.parentPhone,
        "Child's Passport": params.passport ?? '',
        "Child's Gender": params.gender ?? '',
        'Child User ID': params.littleUserId,
        'Child Wallet ID': params.childWalletId,
        'School ID': params.schoolId,
        Type: type,
        Comment: params.comment,
      };
      config.path = 'tables/m4nbse6c8fwcmer/records';
    } else {
      // payload = {
      //   'Name of School': params.school,
      //   "Child's First Name": params.firstName,
      //   "Child's Last Name": params.lastName,
      //   'Date Replaced': params.date,
      //   'Parent Phone Number': params.parentPhone,
      //   Comment: params.comment,
      //   littleUserId: params.littleUserId,
      //   childWalletId: params.childWalletId,
      //   'School ID': params.schoolId,
      //   'Family Name': params.familyName,
      //   'Card PAN': params.cardPan,
      //   Type: type,
      //   'Replacement Payment Status': 'successful',
      // };
      // config.path = 'tables/mdm0qe5hq3vu8ix/records';
    }

    if (Object.keys(payload).length > 0 && config.path != '') {
      this.logger.log('Preparing to send card payment to nocodb.');
      axios
        .post(`${this.baseUrl}/${config.path}`, payload, {
          headers: {
            'xc-token': 'LOx9i7IOR-SCZrIwnqbcZeRKtvJiD2ivxKiU3OpT',
          },
        })
        .then((res) => {
          this.logger.log('Data pushed to NOCO DB');
          console.log(res);
        })
        .catch((err) => {
          this.logger.error(err);
        });
    } else {
      if (config.path == '') {
        this.logger.error('Base URL path is empty.');
      }
    }
  }

  async postStaffCardPayment(
    type: string,
    params: {
      firstName: string;
      lastName: string;
      email: string;
      phone: string;
      school: string;
      userId: string;
      staffWalletId: string;
      schoolId: string;
    },
  ) {
    const config: any = { path: '' };
    const payload = {
      'Full Name': `${params.firstName} ${params.lastName ?? ''}`,
      'Email Address': params.email,
      'Phone Number': params.phone ?? '',
      'School Name': params.school,
      'School ID': params.schoolId,
      'Card Type': type,
      'User ID': params.userId,
      'Wallet ID': params.staffWalletId,
    };
    config.path = 'tables/m5geitpn2mqdqv3/records';

    if (Object.keys(payload).length > 0 && config.path != '') {
      this.logger.log('Preparing to send card payment to nocodb.');
      axios
        .post(`${this.baseUrl}/${config.path}`, payload, {
          headers: {
            'xc-token': 'LOx9i7IOR-SCZrIwnqbcZeRKtvJiD2ivxKiU3OpT',
          },
        })
        .then((res) => {
          this.logger.log('Data pushed to NOCO DB');
          console.log(res);
        })
        .catch((err) => {
          this.logger.error(err);
        });
    } else {
      if (config.path == '') {
        this.logger.error('Base URL path is empty.');
      }
    }
  }

  async postQoreIdKycVerification(type: string, params: {
    status: any;
    firstName?: string;
    lastName?: string;
    phone?: string;
    dateOfBirth?: string;
    address?: string;
    city?: string;
    stateName?: string;
    street?: string;
    lgaName?: string;
    vNIN?: string;
    bvn?: string;
    idNumber?: string;
    passportNumber?: string;
    driverLicense?: string;
    voterCard?: string;
    summary?: any;
    customerReference?: any;
    verificationId?: any;
    rcNumber?: any;
    businessName?: any;
    businessType?: any;
  }) {
    const config: any = { path: '' };
    let payload: any = {};
    const date = new Date();
    const month = date.getMonth() + 1;
    const formattedMonth = month < 10? `0${month}` : month;
    const day = date.getDate();
    const formattedDay = day < 10? `0${day}` : day;
    const formattedDate = `${date.getFullYear()}-${formattedMonth}-${formattedDay}`;

    switch (type) {
      case QoreIdVerificationTypes.NIN: {
        payload = {
          "First Name": params.firstName,
          "Last Name": params.lastName,
          "ID Number": params.idNumber,
          "Status": params.status,
          "Summary": params.summary,
          "Date": formattedDate,
          "CustomerReference": params.customerReference,
        };
        config.path = 'tables/mqd6khdtieizozm/records';
        break;
      }

      case QoreIdVerificationTypes.VNIN: {
        payload = {
          "First Name": params.firstName,
          "Last Name": params.lastName,
          "vNIN": params.vNIN,
          "Status": params.status,
          "Summary": params.summary,
          "Date": formattedDate,
          "CustomerReference": params.customerReference,
        };
        config.path = 'tables/mqd6khdtieizozm/records';
        break;
      }

      case QoreIdVerificationTypes.BVN: {
        payload = {
          "First Name": params.firstName,
          "Last Name": params.lastName,
          "BVN": params.bvn,
          "Status": params.status,
          "Summary": params.summary,
          "Date": formattedDate,
          "CustomerReference": params.customerReference,
        };
        config.path = 'tables/mc2x2jpc7smccpa/records';
        break;
      }

      case QoreIdVerificationTypes.ADDRESS: {
        payload = {
          "First Name": params.firstName,
          "Last Name": params.lastName,
          "Phone": params.phone,
          "Street": params.street,
          "LgaName": params.lgaName,
          "StateName": params.stateName,
          "City": params.city,
          "CustomerReference": params.customerReference,
          "Status": params.status,
          "Summary": params.summary,
          "Date": formattedDate,
          "VerificationId": params.verificationId,
          "RCNumber": params.rcNumber ?? '',
          "BusinessType": params.businessType ?? '',
          "Business Name": params.businessName ?? '',
        };
        config.path = 'tables/mzvzw2cn1090x5s/records';
        break;
      }

      case QoreIdVerificationTypes.PASSPORT: {
        payload = {
          "First Name": params.firstName,
          "Last Name": params.lastName,
          "Passport Number": params.passportNumber,
          "Status": params.status,
          "Summary": params.summary,
          "Date": formattedDate,
          "CustomerReference": params.customerReference,
        };
        config.path = 'tables/mgrya824azovph8/records';
        break;
      }

      case QoreIdVerificationTypes.DRIVERLICENSE: {
        payload = {
          "First Name": params.firstName,
          "Last Name": params.lastName,
          "Driver License": params.driverLicense,
          "Status": params.status,
          "Summary": params.summary,
          "Date": formattedDate,
          "CustomerReference": params.customerReference,
        };
        config.path = 'tables/m24xljqs1o2u3gg/records';
        break;
      }

      case QoreIdVerificationTypes.VOTERCARD: {
        payload = {
          "First Name": params.firstName,
          "Last Name": params.lastName,
          "Date Of Birth": params.dateOfBirth,
          "Voter Card": params.voterCard,
          "Status": params.status,
          "Summary": params.summary,
          "Date": formattedDate,
          "CustomerReference": params.customerReference,
        };
        config.path = 'tables/m9l1mf0h45bm6fp/records';
        break;
      }
    }

    if (Object.keys(payload).length > 0 && config.path != '') {
      this.logger.log('Preparing to send kyc verification to nocodb.');
      axios
        .post(`${this.baseUrl}/${config.path}`, payload, {
          headers: {
            'xc-token': 'LOx9i7IOR-SCZrIwnqbcZeRKtvJiD2ivxKiU3OpT',
          },
        })
        .then((res) => {
          this.logger.log('Data pushed to NOCO DB');
          console.log(res);
        })
        .catch((err) => {
          this.logger.error(err);
        });
    } else {
      if (config.path == '') {
        this.logger.error('Base URL path is empty.');
      }
    }
  }

  async findKycCustomerAddressByReference(customerReference: string) {
    const response = await axios
    .get(`${this.baseUrl}/tables/mzvzw2cn1090x5s/records?where=${encodeURIComponent(`(CustomerReference,eq,${customerReference})`)}`,{
      headers: {
        'xc-token': 'LOx9i7IOR-SCZrIwnqbcZeRKtvJiD2ivxKiU3OpT',
      },
    });

    return response.data;
  }

  async updateKycCustomerAddressByReference(customerReference: string, payload: any) {
    const date = new Date();
    const month = date.getMonth() + 1;
    const formattedMonth = month < 10? `0${month}` : month;
    const day = date.getDate();
    const formattedDay = day < 10? `0${day}` : day;
    const formattedDate = `${date.getFullYear()}-${formattedMonth}-${formattedDay}`;

    axios.patch(`${this.baseUrl}/tables/mzvzw2cn1090x5s/records`, {
      'CustomerReference': customerReference,
      'DateUpdated': formattedDate,
      ...payload,
    }, {
      headers: {
        'xc-token': 'LOx9i7IOR-SCZrIwnqbcZeRKtvJiD2ivxKiU3OpT',
      },
    }).then((res) => {
      console.log(res);
    }).catch((err) => {
      console.log(err);
    });
  }
}
