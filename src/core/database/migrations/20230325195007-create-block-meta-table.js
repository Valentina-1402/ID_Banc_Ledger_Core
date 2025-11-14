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

    return queryInterface.createTable('block_meta', {
      ...baseModel(Sequelize),
      account_id: {
        type: Sequelize.UUID,
        allowNull: false,
      },

      block_tx_limit: {
        type: Sequelize.INTEGER,
        allowNull: false,
      },

      transition_tx_id: {
        type: Sequelize.UUID,
        allowNull: false,
      },

      opening_date: {
        type: Sequelize.TEXT,
        allowNull: false,
      },

      closing_date: {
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
    await queryInterface.dropTable('block_meta', {});
  },
};
