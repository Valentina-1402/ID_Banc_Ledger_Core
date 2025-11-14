

### LIST TRANSACTION
#### REQUEST
```js
curl -X 'GET' \
  'https://my-website.com/wallet/grupp-provider/list-transactions?startTime=2020-01-03&endTime=2020-01-03&page=1&status=successful&transactionType=TRANSFER' \
  -H 'accept: application/json' \
  -H 'Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VybmFtZSI6ImRldnN1cGVyQHNjaGxlZGdlci5jb20iLCJzdWIiOiIyMDllZmYxNi02MmQ2LTQ0MzMtODQyMy05OWZjODg4NzY4MmIiLCJ0eXBlIjoic3VwZXJfYWRtaW4iLCJ1c2VUZXN0RW52aXJvbm1lbnQiOmZhbHNlLCJlbWFpbCI6ImRldnN1cGVyQHNjaGxlZGdlci5jb20iLCJ1c2VySWQiOiIyMDllZmYxNi02MmQ2LTQ0MzMtODQyMy05OWZjODg4NzY4MmIiLCJpYXQiOjE3MTY5ODU3MDgsImV4cCI6MTcxNzU5MDUwOH0.6lRx76GAkBGQRH2DBKa5OQR7Ehlqkj3pAKAHn0tO7zI'
```

#### RESPONSE


```js
{
  "total": 3,
  "page": 1,
  "list": [
    {
      "transactionType": "TRANSFER",
      "amount": 250,
      "customerBillerId": "2191677485",
      "product": "057",
      "reference": "TRF-64035c47-116b-4705-a2db-f9411fb0eba0",
      "transactionStatus": "PAYMENT SUCCESSFUL",
      "timeCreated": 1716988818553,
      "recipientId": null,
      "recipientAccountNumber": "2191677485",
      "recipientBank": "Zenith",
      "recipientName": "Israel Duff",
      "user": "Israel Duff",
      "transactionId": "c589987d-ff7c-4f6c-9211-0e915ccd93db",
      "serviceFeePercentage": false,
      "cardRRN": null,
      "cardPan": null,
      "serviceFee": 13,
      "cashbackFee": 0,
      "firstName": "David",
      "lastName": "carlson",
      "phoneNumber": "",
      "profileImageId": "6634bbb9b17c7a0018912aee",
      "userType": "BANKER",
      "businessName": "Mint mfb",
      "currency": null
    },
    {
      "transactionType": "COMMISSION",
      "amount": 14,
      "customerBillerId": null,
      "product": "Wallet Credit Commission",
      "reference": "COM-b852b174-e0fc-4005-9bcc-55b3bad74159",
      "transactionStatus": "SUCCESSFUL",
      "timeCreated": 1716977915519,
      "recipientId": null,
      "recipientAccountNumber": null,
      "recipientBank": null,
      "recipientName": null,
      "user": "Banker's service fee commission",
      "transactionId": "b36c7f42-6588-41f5-ae9c-6e86dfdab2a3",
      "serviceFeePercentage": false,
      "cardRRN": null,
      "cardPan": null,
      "serviceFee": 0,
      "cashbackFee": 0,
      "firstName": "David",
      "lastName": "carlson",
      "phoneNumber": "",
      "profileImageId": "6634bbb9b17c7a0018912aee",
      "userType": "BANKER",
      "businessName": "Mint mfb",
      "currency": null
    },
    {
      "transactionType": "DISBURSEMENT",
      "amount": 77,
      "customerBillerId": null,
      "product": null,
      "reference": "DIB-04c27f79-0335-4a51-95bc-002b1a910c7f",
      "transactionStatus": "SUCCESSFUL",
      "timeCreated": 1716977909802,
      "recipientId": null,
      "recipientAccountNumber": null,
      "recipientBank": null,
      "recipientName": null,
      "user": "Banker disbursement debit",
      "transactionId": "8181d973-8987-4b02-a68f-12f9ab11b90a",
      "serviceFeePercentage": false,
      "cardRRN": null,
      "cardPan": null,
      "serviceFee": 0,
      "cashbackFee": 0,
      "firstName": "David",
      "lastName": "carlson",
      "phoneNumber": "",
      "profileImageId": "6634bbb9b17c7a0018912aee",
      "userType": "BANKER",
      "businessName": "Mint mfb",
      "currency": null
    }
  ]
}
```


### CHECK BALANCE
#### REQUEST
```js
curl -X 'GET' \
  'https://my-website.com/wallet/grupp-provider/balance' \
  -H 'accept: */*' \
  -H 'Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VybmFtZSI6ImRldnN1cGVyQHNjaGxlZGdlci5jb20iLCJzdWIiOiIyMDllZmYxNi02MmQ2LTQ0MzMtODQyMy05OWZjODg4NzY4MmIiLCJ0eXBlIjoic3VwZXJfYWRtaW4iLCJ1c2VUZXN0RW52aXJvbm1lbnQiOmZhbHNlLCJlbWFpbCI6ImRldnN1cGVyQHNjaGxlZGdlci5jb20iLCJ1c2VySWQiOiIyMDllZmYxNi02MmQ2LTQ0MzMtODQyMy05OWZjODg4NzY4MmIiLCJpYXQiOjE3MTY5ODU3MDgsImV4cCI6MTcxNzU5MDUwOH0.6lRx76GAkBGQRH2DBKa5OQR7Ehlqkj3pAKAHn0tO7zI'
```

#### RESPONSE
```js
{
  "status": true,
  "data": {
    "id": "e7593610-5bc7-42f5-a782-453af74ca83d",
    "currency": "NGN",
    "balance": 10272.03,
    "totalDebit": 6033471.62,
    "totalCredit": 5444529.65,
    "bookBalance": 0,
    "timeCreated": 1632839697280,
    "numberOfTransaction": 2309
  }
}
```

### LIST BANKS
#### REQUEST
```js
curl -X 'GET' \
  'https://my-website.com/wallet/grupp-provider/list-banks' \
  -H 'accept: */*' \
  -H 'Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VybmFtZSI6ImRldnN1cGVyQHNjaGxlZGdlci5jb20iLCJzdWIiOiIyMDllZmYxNi02MmQ2LTQ0MzMtODQyMy05OWZjODg4NzY4MmIiLCJ0eXBlIjoic3VwZXJfYWRtaW4iLCJ1c2VUZXN0RW52aXJvbm1lbnQiOmZhbHNlLCJlbWFpbCI6ImRldnN1cGVyQHNjaGxlZGdlci5jb20iLCJ1c2VySWQiOiIyMDllZmYxNi02MmQ2LTQ0MzMtODQyMy05OWZjODg4NzY4MmIiLCJpYXQiOjE3MTY5ODU3MDgsImV4cCI6MTcxNzU5MDUwOH0.6lRx76GAkBGQRH2DBKa5OQR7Ehlqkj3pAKAHn0tO7zI'
```

#### RESPONSE
```js
{
  "status": true,
  "data": [
    {
      "name": "GTBank",
      "code": "058",
      "url": "https://res.cloudinary.com/dbhhyyqd5/image/upload/v1589647868/banks/Mask_Group_6_2x_ajl9qn.png"
    },
    {
      "name": "Access Bank",
      "code": "044",
      "url": "https://res.cloudinary.com/dbhhyyqd5/image/upload/v1589651227/banks/access_aylbko.png"
    },
    {
      "name": "Diamond (Access) Bank",
      "code": "063",
      "url": "https://res.cloudinary.com/dbhhyyqd5/image/upload/v1589651359/banks/diamond-bank-squarelogo_ituugx.png"
    },
    {
      "name": "First Bank",
      "code": "011",
      "url": "https://res.cloudinary.com/dbhhyyqd5/image/upload/v1589647868/banks/Mask_Group_11_2x_xfhqln.png"
    },
    {
      "name": "United Bank for Africa",
      "code": "033",
      "url": "https://res.cloudinary.com/dbhhyyqd5/image/upload/v1589647868/banks/Mask_Group_7_2x_g5z8mp.png"
    },
    {
      "name": "Zenith Bank",
      "code": "057",
      "url": "https://res.cloudinary.com/dbhhyyqd5/image/upload/v1589647869/banks/Mask_Group_15_2x_aymcr2.png"
    },

    ...
  ]
}
```

### CREATE TRANSACTION
#### REQUEST
```js
curl -X 'POST' \
  'https://my-website.com/wallet-providers/grupp/transfer' \
  -H 'accept: */*' \
  -H 'Content-Type: application/json' \
  -d '{
  "amount": 250,
  "fromWalletAccountNumber": "0038273843",
  "toExternalAccountNumber": "2191677485",
  "accountName": "Israel Duff",
  "bankName": "Zenith",
  "bankCode": "057",
  "memo": "Testing transfer",
  "ownerId": "string",
  "organizationId": "string",
  "clientRef": "string333"
}'
```

#### RESPONSE
```js
{
  "data": {
    "id": "c589987d-ff7c-4f6c-9211-0e915ccd93db",
    "amount": 250,
    "customerBillerId": "2191677485",
    "userId": null,
    "transactionReference": "TRF-64035c47-116b-4705-a2db-f9411fb0eba0",
    "transactionStatus": "Pending",
    "transactionType": "transfer",
    "user": "Israel Duff",
    "product": "057",
    "timeCreated": 1716988818553
  },
  "statusCode": 200,
  "message": "OK!"
}
```