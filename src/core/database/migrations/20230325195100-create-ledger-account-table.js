'use strict';

// eslint-disable-next-line @typescript-eslint/no-var-requires
const baseModel = require('../base-model/base-model.migration');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    /**
     * Add altering commands here.
     *
     * Example:
     * await queryInterface.createTable('users', { id: Sequelize.INTEGER });
     */

    return queryInterface.createTable('ledger_accounts', {
      ...baseModel(Sequelize),
      account_number: {
        type: Sequelize.TEXT,
        allowNull: false,
      },

      status: {
        type: Sequelize.ENUM,
        values: ['pending', 'approved'],
        allowNull: false,
      },

      book: {
        type: Sequelize.ENUM,
        values: ['general_journal', 'cash_receipt'],
        allowNull: false,
      },

      particular: {
        type: Sequelize.TEXT,
        allowNull: false,
      },

      owner_id: {
        type: Sequelize.UUID,
        allowNull: true,
      },

      label: {
        type: Sequelize.TEXT,
        allowNull: true,
      },

      current_active_block_id: {
        type: Sequelize.UUID,
        allowNull: false,
      },

      block_count: {
        type: Sequelize.INTEGER,
        allowNull: false,
      },
    });
  },

  async down(queryInterface, Sequelize) {
    /**
     * Add reverting commands here.
     *
     * Example:
     * await queryInterface.dropTable('users');
     */
    await queryInterface.dropTable('ledger_accounts', {});
  },
};
