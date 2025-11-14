# LOAN APP

## How will the loan App work?
The loan app has several components that make up the whole loan service
1. The Loan Profile
2. Loan Disburster
3. Bi-directional callback system


### The Loan Profile
The loan profile is a record such as bvn, phone number and other relevant data that may be required for verification of the customer or organization. This profile represents the customer (or organization) in the loan system. The profile will have a very important (and sensitive) field called **credit score**. The credit score is a number that represents the maximum amount a customer (or organization) is able to loan at a particular point in time.
The loan profile will be a dynamic profile that gets better (or worse) via the credit score everytime a customer loans and repays back on time (or even defaults).

For example, consider a customer's profile that has a credit score of 3 as at when the customer was created in the loan platform. Let's also say that the admins have agreed that a credit score of 3 will afford the customer to borrow a maximum of N300k. Then when the user loans the N300k, pays back on time, then the profile credit score can be increased (either automatically based on agreed algorithm or manually as desired by the admins) to something like 4, so that such a customer in the future can now loan more than the 300k. If it's in the case where the customer didn't pay up on time, then the profile credit score can be reduced to maybe 2 so that the customer may be able to loan lower amounts based on the customer's performance.

The loan profile brings the following advantages:
1. Enables loan to be approved / declined easily based on the content of the profile without needed to verify the customer / organization everytime they want a loan.
2. Enables admins and the customers to know how much they are able to loan.

## Loan Disburster
The loan disburster is any (external) system that will be reponsible for disbursing and handling repayments and confirmations of loans to customers. The disburser system will implement the following endpoints:
1. Endpoint to initialize loan disbursement for a given virtual account.
2. The disburster will notify (via callback) the loan app when it has successfully disbursed a loan to the given virtual account
3. Endpoint to initialize loan repayment for a given virtual account.
4. The disburser will notify (via callback) the loan app whether the repayment was successfull or not.

The payed system (or any other system) can be and also implement the disbursement endpoints above.


## Bi-directional callback system
The Bi-directional callback system implies that every callback implemented by the loan disburser will also be implemented by the loan app.

Why?

this is because the loan app will be used by other apps (such as Cafeone, Payed, Schoolable etc) hence, they too needs to be notified when a loan is disbursed and repayed. Here is a run down of the loan service phases:

### Loan Request Phase
1. customer requests for loan (e.g via cafeone)
2. Admin approves loan (via admin endpoint on the loan app)
3. Loan App calls Disburster's ***Initialize loan disbursement endpoint***
4. When the disburster successfully disburses loan to the virtual account, it then notifies the loan app via a callback.
5. The loan app in turn notifies the app (e.g cafeone) that requested the via a callback, so that the app can do a credit to the customer on it's end.

### Loan Repayment Phase
The loan repayment phase consist of the following:
1. Early repayment
2. On time Repayment (or automated repayment)
3. Late repayment (such as the case when customer defaults)

#### Early Repayment
Early repayment happens when the customer decides to repay the loan before the due date. In this case, the customer will 
1. fund the virtual account via any means, and 
2. Instructs the app client (e.g cafeone) to repay the loan
3. App client (e.g Cafeone) then calls on the loan app to trigger repayment
4. Loan app calls on Disburster's ***Initialize loan repayment endpoint**
5. Disburster notifies loan app via callback whether or not the loan disbursement was successfull
5. Loan app then does it's house keeping chores and then notifies the app client (e.g cafeone) of the status of the repayment.


#### On Time Repayment
The on time repayment happens when the customer pays on time. Here is how that is done:
1. the customer will fund the virtual account via any means on or before the due date.
2. Loan app will automatically call on Disburster's ***Initialize loan repayment endpoint**
3. Disburster notifies loan app via callback whether or not the loan disbursement was successfull
4. Loan app then does it's house keeping chores and then notifies the app client (e.g cafeone) of the status of the repayment.


#### Late Repayment
The late repayment occurs when the customer defaults on repayment when past the due date. The late repayment might be implemented just like the on time repayment but might have to take in part payments by continuosly debiting the virtual account until the loan is fully payed. This type of repayment might be accompanied by penalty to be agreed upon by admins or stakeholders.


## Initial endpoints / services of the loan app
1. Loan Profile Managment
    - Create Loan Profile (internal endpoint)
    - Approve Loan Profile (Admin endpoint)
    - Update Loan Profile (Admin endpoint)
    - View loan profile (User endpoint)
    - View Loan Profile (Admin endpoint)
    - List Loan Profiles (Admin)
2. Loan Management endpoints
    - Request Loan endpoint (User)
    - Approve / Decline loan endpoint (Admin)
    - Loan repayment endpoint (manual loan repayment)
3. Loan Disbursement management
    - Loan disburster (a system that abstracts away the entity that will disburse loans)
    - Callback for initializing loan disbursements (from the disburster)
    - Callback for initializing loan repayments
4. Notification
    - Sending of emails for various phases of the loan process
    - Other notification for various phases of the loan process
5. API key managment endpoints
    - Generate API key (user)
    - The api key for the app clients (user) to authenticate on the loan app
6. Mono integration
7. Jobs to handle loan due dates and others
