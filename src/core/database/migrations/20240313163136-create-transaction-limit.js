'use strict';

// eslint-disable-next-line @typescript-eslint/no-var-requires
const baseModel = require('../base-model/base-model.migration');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('transaction_limits', {
      ...baseModel(Sequelize),
      target_id: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      interval: {
        type: Sequelize.STRING,
        values: [
          'daily_transaction_limit_interval',
          'weekly_transaction_limit_interval',
          'monthly_transaction_limit_interval',
        ],
        allowNull: false,
      },
      type: {
        type: Sequelize.STRING,
        values: ['card_transaction_limit', 'wallet_transaction_limit'],
        allowNull: false,
      },
      amount: {
        type: Sequelize.FLOAT,
        allowNull: false,
        defaultValue: 0,
      },
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('transaction_limits', {});
  },
};
