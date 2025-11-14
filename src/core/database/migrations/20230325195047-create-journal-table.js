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

    return queryInterface.createTable('journal_entries', {
      ...baseModel(Sequelize),
      name: {
        type: Sequelize.TEXT,
        allowNull: false,
      },

      type: {
        type: Sequelize.ENUM,
        values: ['credit', 'debit'],
        allowNull: false,
      },

      amount: {
        type: Sequelize.FLOAT,
        allowNull: false,
      },

      block_id: {
        type: Sequelize.UUID,
        allowNull: false,
      },

      transaction_id: {
        type: Sequelize.UUID,
        allowNull: false,
      },

      owner_id: {
        allowNull: true,
        type: Sequelize.STRING,
      },

      memo: {
        type: Sequelize.STRING,
        allowNull: true,
      },

      account_number: {
        type: Sequelize.STRING,
        allowNull: true,
      },

      organization_id: {
        allowNull: true,
        type: Sequelize.STRING,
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
    await queryInterface.dropTable('journal_entries', {});
  },
};
