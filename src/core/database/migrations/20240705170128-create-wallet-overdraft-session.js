'use strict';

// eslint-disable-next-line @typescript-eslint/no-var-requires
const baseModel = require('../base-model/base-model.migration');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('wallet_overdraft_sessions', {
      ...baseModel(Sequelize),
      wallet_overdraft_id: {
        type: Sequelize.UUID,
        allowNull: false,
      },
      status: {
        type: Sequelize.ENUM,
        values: ['in_progress', 'paused', 'completed'],
        allowNull: false,
      },
      moratorium_start_date: {
        type: Sequelize.DATE,
        allowNull: false,
      },
      moratorium_end_date: {
        type: Sequelize.DATE,
        allowNull: false,
      },
      last_interest_accrued_date: {
        type: Sequelize.DATE,
        allowNull: true,
      },
      interest_rate: {
        type: Sequelize.FLOAT,
        allowNull: false,
      },
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('wallet_overdraft_sessions', {});
  },
};
