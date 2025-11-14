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
  'image_liveness',
];
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.sequelize.query(
      "ALTER TYPE enum_documents_verifications_document_type ADD VALUE 'image_liveness'",
    );
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.sequelize.query(
      "ALTER TYPE enum_documents_verifications_document_type DROP VALUE 'image_liveness'",
    );
  },
};
