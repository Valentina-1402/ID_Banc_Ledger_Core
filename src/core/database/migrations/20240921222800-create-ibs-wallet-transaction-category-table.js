'use strict';

// eslint-disable-next-line @typescript-eslint/no-var-requires
const baseModel = require('../base-model/base-model.migration');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('ibs_wallet_transaction_categories', {
      ...baseModel(Sequelize),
      
      ibs_organization_id: {
        type: Sequelize.UUID,
        allowNull: false,
      },
      ibs_wallet_id: {
        type: Sequelize.UUID,
        allowNull: false,
      },
      category_title: {
        type: Sequelize.TEXT,
        allowNull: false,
      },
      status: {
        type: Sequelize.ENUM(
          'active', 'inactive'
        ),
        allowNull: false,
      },
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('ibs_wallet_transaction_categories', {});
  },
};
