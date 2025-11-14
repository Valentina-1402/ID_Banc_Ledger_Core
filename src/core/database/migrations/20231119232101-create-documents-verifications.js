'use strict';

const documentsTypes = [
  'passport',
  'driver_license',
  'nin',
  'vnin',
  'prepared_meter_number',
  'account_number',
  'bvn',
  'tin',
  'bvn360view',
  'shareholderdetails',
  'cac',
];
const documentVerificationStatuses = [
  'pending',
  'processing',
  'successful',
  'unsuccessful',
];
// eslint-disable-next-line @typescript-eslint/no-var-requires
const baseModel = require('../base-model/base-model.migration');
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('documents_verifications', {
      ...baseModel(Sequelize),
      customer_reference: {
        type: Sequelize.STRING,
      },
      document_type: {
        type: Sequelize.ENUM(documentsTypes),
      },
      document_number: {
        type: Sequelize.STRING,
      },
      status: {
        type: Sequelize.ENUM(documentVerificationStatuses),
      },
      external_service_response: {
        type: Sequelize.JSON,
      },
    });
  },
  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('documents_verifications', {});
  },
};
