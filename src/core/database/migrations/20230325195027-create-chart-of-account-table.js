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

    return queryInterface.createTable('chart_of_accounts', {
      ...baseModel(Sequelize),
      name: {
        type: Sequelize.TEXT,
        allowNull: false,
        unique: true,
      },

      account_number: {
        type: Sequelize.TEXT,
        allowNull: false,
        unique: true,
      },

      type: {
        type: Sequelize.ENUM,
        values: ['asset', 'liability', 'equity', 'revenue', 'expensis'],
        allowNull: false,
      },

      description: {
        type: Sequelize.TEXT,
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
    await queryInterface.dropTable('chart_of_accounts', {});
  },
};
