'use strict';

// eslint-disable-next-line @typescript-eslint/no-var-requires
const baseModel = require('../base-model/base-model.migration');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('transaction_sessions', {
      ...baseModel(Sequelize),
      session_id: {
        type: Sequelize.STRING,
        allowNull: false,
        unique: true,
      },
      session_entity: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      description: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      app_id: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      meta_data: {
        type: Sequelize.JSONB,
        allowNull: true,
        defaultValue: {},
      },
      is_closed: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: false
      },
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('transaction_sessions', {});
  },
};
