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

    return queryInterface.createTable('api_keys', {
      ...baseModel(Sequelize),
      owner_id: {
        type: Sequelize.UUID,
        allowNull: false,
      },

      test_secret_key: {
        type: Sequelize.TEXT,
        allowNull: false,
      },

      test_public_key: {
        type: Sequelize.TEXT,
        allowNull: false,
      },

      live_secret_key: {
        type: Sequelize.TEXT,
        allowNull: false,
      },

      live_public_key: {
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
    await queryInterface.dropTable('api_keys', {});
  },
};
