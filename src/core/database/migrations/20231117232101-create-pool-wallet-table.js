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

    return queryInterface.createTable('pool_wallets', {
      ...baseModel(Sequelize),
      organization_id: {
        type: Sequelize.UUID,
        allowNull: false,
      },

      account_number: {
        type: Sequelize.STRING,
        unique: false,
        allowNull: false,
      },

      name: {
        type: Sequelize.STRING,
        unique: false,
        allowNull: false,
      },

      description: {
        type: Sequelize.TEXT,
        allowNull: true,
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
    return queryInterface.dropTable('pool_wallets', {});
  },
};
