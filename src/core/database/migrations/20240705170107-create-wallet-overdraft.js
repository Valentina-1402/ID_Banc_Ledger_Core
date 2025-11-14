'use strict';

// eslint-disable-next-line @typescript-eslint/no-var-requires
const baseModel = require('../base-model/base-model.migration');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('wallet_overdrafts', {
      ...baseModel(Sequelize),
      overdraft_ledger_account_number: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      accrued_interest_ledger_account_number: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      negative_limit: {
        type: Sequelize.FLOAT,
        allowNull: true,
      },
      interest_rate: {
        type: Sequelize.FLOAT,
        allowNull: true,
      },
      interest_balance: {
        type: Sequelize.FLOAT,
        allowNull: false,
      },
      overdraft_balance: {
        type: Sequelize.FLOAT,
        allowNull: false,
      },
      wallet_id: {
        type: Sequelize.UUID,
        allowNull: false,
      },
      owner_id: {
        type: Sequelize.UUID,
        allowNull: false,
      },
      moratorium_period: {
        type: Sequelize.INTEGER,
        allowNull: true,
      },
      should_accrue_interest: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: true,
      },
      status: {
        type: Sequelize.ENUM,
        values: ['passed_due_date', 'moratorium_period', 'good_standing'],
        allowNull: false,
      },
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('wallet_overdrafts', {});
  },
};
