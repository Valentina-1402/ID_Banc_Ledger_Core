'use strict';

// eslint-disable-next-line @typescript-eslint/no-var-requires
const baseModel = require('../base-model/base-model.migration');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('ledger_liens', {
      ...baseModel(Sequelize),
      account_number: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      lien_amount: {
        type: Sequelize.FLOAT,
        defaultValue: 0,
      },
      lien_reference: {
        type: Sequelize.STRING,
        allowNull: false,
        unique: true,
      },
      status: {
        type: Sequelize.ENUM('pending', 'debited', 'reversed'),
        allowNull: false,
      },
      memo: {
        type: Sequelize.STRING,
        allowNull: true,
      },
    });

    await queryInterface.addColumn('ledger_accounts', 'lien_balance', {
      type: Sequelize.FLOAT,
      defaultValue: 0,
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('ledger_liens', {});
  },
};
