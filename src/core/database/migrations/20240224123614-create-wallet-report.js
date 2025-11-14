'use strict';
// eslint-disable-next-line @typescript-eslint/no-var-requires
const baseModel = require('../base-model/base-model.migration');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('wallet_report_summaries', {
      ...baseModel(Sequelize),
      organization_id: {
        type: Sequelize.STRING,
      },
      report_date: {
        type: Sequelize.STRING,
      },
      opening_balance: {
        type: Sequelize.FLOAT,
        defaultValue: 0,
        allowNull: false,
      },
      closing_balance: {
        type: Sequelize.FLOAT,
        defaultValue: 0,
        allowNull: false,
      },
      total_credits: {
        type: Sequelize.FLOAT,
        defaultValue: 0,
        allowNull: false,
      },
      total_debits: {
        type: Sequelize.FLOAT,
        defaultValue: 0,
        allowNull: false,
      },
      cummulative_credits: {
        type: Sequelize.FLOAT,
        defaultValue: 0,
        allowNull: false,
      },
      cummulative_debits: {
        type: Sequelize.FLOAT,
        defaultValue: 0,
        allowNull: false,
      },
      transactions_count: {
        type: Sequelize.INTEGER,
        defaultValue: 0,
        allowNull: false,
      },
      cummulative_transactions_count: {
        type: Sequelize.INTEGER,
        defaultValue: 0,
        allowNull: false,
      },
      total_wallet_count: {
        type: Sequelize.INTEGER,
        defaultValue: 0,
        allowNull: false,
      },
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('wallet_report_summaries', {});
  },
};
