'use strict';
// eslint-disable-next-line @typescript-eslint/no-var-requires
const baseModel = require('../base-model/base-model.migration');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    return queryInterface.createTable('wallet_provider_links', {
      ...baseModel(Sequelize),
      account_number: {
        type: Sequelize.STRING,
        allowNull: false,
      },

      provider_account_number: {
        type: Sequelize.STRING,
        unique: true,
        allowNull: false,
      },

      provider: {
        type: Sequelize.ENUM,
        values: ['readycash', 'sterling', 'payed'],
        allowNull: false,
      },

      provider_account_name: {
        allowNull: true,
        type: Sequelize.STRING,
      },
      provider_bank_name: {
        allowNull: true,
        type: Sequelize.STRING,
      },

      provider_bank_code: {
        allowNull: true,
        type: Sequelize.STRING,
      },

      provider_meta_data: {
        allowNull: true,
        type: Sequelize.JSONB,
      },
    });
  },

  async down(queryInterface, Sequelize) {
    return queryInterface.dropTable('wallet_provider_links', {});
  },
};
