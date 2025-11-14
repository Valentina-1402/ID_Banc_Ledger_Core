'use strict';

// eslint-disable-next-line @typescript-eslint/no-var-requires
const baseModel = require('../base-model/base-model.migration');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('pos_failed_transactions', {
      ...baseModel(Sequelize),
      amount: {
        type: Sequelize.FLOAT,
        allowNull: false,
        defaultValue: 0,
      },
      pos_profile_id: {
        type: Sequelize.UUID,
        allowNull: false,
      },
      outflow_wallet_id: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      inflow_wallet_id: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      terminal_id: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      user_id: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      memo: {
        type: Sequelize.TEXT,
        allowNull: true,
      },
      meta_data: {
        type: Sequelize.JSONB,
        allowNull: true,
      },
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('pos_failed_transactions', {});
  },
};
