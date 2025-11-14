'use strict';

// eslint-disable-next-line @typescript-eslint/no-var-requires
const baseModel = require('../base-model/base-model.migration');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('ibs_wallet_beneficiaries', {
      ...baseModel(Sequelize),
      ibs_account_type: {
        type: Sequelize.ENUM(
          'internal', 'external'
        ),
        allowNull: false,
      },
      ibs_organization_id: {
        type: Sequelize.UUID,
        allowNull: false,
      },
      account_name: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      account_number: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      status: {
        type: Sequelize.ENUM(
          'active', 'inactive', 'pending'
        ),
        allowNull: false,
      },
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('ibs_wallet_beneficiaries', {});
  },
};
