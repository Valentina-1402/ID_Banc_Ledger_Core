'use strict';

// eslint-disable-next-line @typescript-eslint/no-var-requires
const baseModel = require('../base-model/base-model.migration');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('ibs_wallets', {
      ...baseModel(Sequelize),
      ibs_wallet_type: {
        type: Sequelize.ENUM(
          'overdraft', 'spend', 'treasury'
        ),
        allowNull: false,
      },
      ibs_organization_id: {
        type: Sequelize.UUID,
        allowNull: false,
      },
      wallet_id: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      wallet_snapshot: {
        type: Sequelize.JSON,
        allowNull: false,
        defaultValue: {},
      },
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('ibs_wallets', {});
  },
};
