'use strict';

// eslint-disable-next-line @typescript-eslint/no-var-requires
const baseModel = require('../base-model/base-model.migration');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('virtual_account_sessions', {
      ...baseModel(Sequelize),
      account_name: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      virtual_account_number: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      app_id: {
        type: Sequelize.TEXT,
        allowNull: true,
      },
      external_session_id: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      virtual_account_profile_id: {
        type: Sequelize.UUID,
        allowNull: true,
      },
      type: {
        type: Sequelize.ENUM,
        values: ['static', 'dynamic'],
        allowNull: false,
      },
      amount: {
        type: Sequelize.FLOAT,
        allowNull: true,
      },
      expiration_time: {
        type: Sequelize.BIGINT,
        allowNull: true,
      },
      is_used: {
        type: Sequelize.BOOLEAN,
        defaultValue: false,
      },
      is_expired: {
        type: Sequelize.BOOLEAN,
        defaultValue: false,
      },
      is_blocked: {
        type: Sequelize.BOOLEAN,
        defaultValue: false,
      },
      inflow_meta_data: {
        type: Sequelize.JSONB,
        allowNull: true,
      },
      settlement_meta_data: {
        type: Sequelize.JSONB,
        allowNull: true,
      },
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('virtual_account_sessions', {});
  },
};
