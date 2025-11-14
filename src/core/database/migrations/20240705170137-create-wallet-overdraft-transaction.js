'use strict';

// eslint-disable-next-line @typescript-eslint/no-var-requires
const baseModel = require('../base-model/base-model.migration');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('wallet_overdraft_transactions', {
      ...baseModel(Sequelize),
      wallet_overdraft_id: {
        type: Sequelize.UUID,
        allowNull: false,
      },
      wallet_overdraft_session_id: {
        type: Sequelize.UUID,
        allowNull: false,
      },
      status: {
        type: Sequelize.ENUM,
        values: ['pending', 'successful', 'failed'],
        allowNull: false,
      },
      amount: {
        type: Sequelize.FLOAT,
        allowNull: false,
      },
      memo: {
        type: Sequelize.TEXT,
        allowNull: true,
      },
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('wallet_overdraft_transactions', {});
  },
};
