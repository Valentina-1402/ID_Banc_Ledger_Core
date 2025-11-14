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

    return queryInterface.createTable('account_blocks', {
      ...baseModel(Sequelize),
      account_id: {
        type: Sequelize.UUID,
        allowNull: false,
      },

      is_current_block: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
      },

      status: {
        type: Sequelize.ENUM,
        values: ['open', 'close'],
        allowNull: false,
      },

      block_size: {
        type: Sequelize.INTEGER,
        allowNull: false,
      },

      transactions_count: {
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
    await queryInterface.dropTable('account_blocks', {});
  },
};
