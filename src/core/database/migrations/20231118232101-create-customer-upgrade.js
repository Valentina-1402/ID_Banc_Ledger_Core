'use strict';
const tiers = ['2', '3'];
const accountTypes = ['bussiness', 'personal'];
const idTypes = ['passport', 'driver_license', 'nin', 'vnin', 'voters_card'];
const upgradeRequestStatuses = ['pending', 'approved', 'unapproved'];
const bussinessTypes = ['limited_liability', 'sole_proprietor'];
// eslint-disable-next-line @typescript-eslint/no-var-requires
const baseModel = require('../base-model/base-model.migration');
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('customer_upgrades', {
      ...baseModel(Sequelize),
      customer_reference: {
        allowNull: false,
        unique: true,
        type: Sequelize.STRING,
      },
      wallet_account_number: {
        type: Sequelize.STRING,
      },
      tier: {
        type: Sequelize.ENUM(tiers),
      },
      account_type: {
        type: Sequelize.ENUM(accountTypes),
      },
      id_type: {
        type: Sequelize.ENUM(idTypes),
      },
      id_number: {
        type: Sequelize.STRING,
      },
      id_url: {
        type: Sequelize.STRING,
      },
      dob: {
        type: Sequelize.DATE,
      },
      phone: {
        type: Sequelize.STRING,
      },
      status: {
        type: Sequelize.ENUM(upgradeRequestStatuses),
        defaultValue: 'pending',
      },
      bvn: {
        type: Sequelize.STRING,
      },
      prepared_meter_number: {
        type: Sequelize.STRING,
      },
      utility_bill_url: {
        type: Sequelize.STRING,
      },
      business_type: {
        type: Sequelize.ENUM(bussinessTypes),
      },
      cac_rn_number: {
        type: Sequelize.STRING,
      },
      cac_certificate_url: {
        type: Sequelize.STRING,
      },
      memat_url: {
        type: Sequelize.STRING,
      },
      form_c02_url: {
        type: Sequelize.STRING,
      },
      form_c07_url: {
        type: Sequelize.STRING,
      },
      business_name_certificate_url: {
        type: Sequelize.STRING,
      },
    });
  },
  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('customer_upgrades', {});
  },
};
