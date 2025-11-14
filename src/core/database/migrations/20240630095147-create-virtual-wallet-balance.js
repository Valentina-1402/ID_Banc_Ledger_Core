'use strict';

// eslint-disable-next-line @typescript-eslint/no-var-requires
const baseModel = require('../base-model/base-model.migration');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('virtual_wallet_balances', {
      ...baseModel(Sequelize),
      balance: {
        type: Sequelize.FLOAT,
        allowNull: false,
        defaultValue: 0,
      },
      wallet_id: {
        type: Sequelize.UUID,
        allowNull: false,
        unique: true,
      },
      owner_id: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      account_number: {
        type: Sequelize.STRING,
        allowNull: false,
        unique: true,
      },
      ledger_account_number: {
        type: Sequelize.STRING,
        allowNull: false,
        unique: true,
      },
      app_id: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      payroll_app_id: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      organization_id: {
        type: Sequelize.TEXT,
        allowNull: true,
      },
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('virtual_wallet_balances', {});
  },
};
