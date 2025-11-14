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

    await queryInterface.createTable('checkins_checkouts', {
      ...baseModel(Sequelize),
      type: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      access_location_name: {
        type: Sequelize.TEXT,
        allowNull: false,
      },
      access_location_id: {
        type: Sequelize.UUID,
        allowNull: false,
      },
      user_id: {
        type: Sequelize.UUID,
        allowNull: false,
      },

      user_name: {
        type: Sequelize.STRING,
        allowNull: false,
      },

      organization_id: {
        type: Sequelize.UUID,
        allowNull: false,
      },

      organization_name: {
        type: Sequelize.STRING,
        allowNull: false,
      },

      time_stamp: {
        type: Sequelize.BIGINT,
        allowNull: false,
      },

      app_id: {
        type: Sequelize.STRING,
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

    await queryInterface.dropTable('checkins_checkouts', {});
  },
};
