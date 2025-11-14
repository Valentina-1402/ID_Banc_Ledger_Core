'use strict';

// eslint-disable-next-line @typescript-eslint/no-var-requires
const baseModel = require('../base-model/base-model.migration');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('dynamic_virtual_accounts', {
      ...baseModel(Sequelize),
      account_name: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      dynamic_account_number: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      settlement_account_number: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      app_id: {
        type: Sequelize.TEXT,
        allowNull: true,
      },
      session_id: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      organization_id: {
        type: Sequelize.UUID,
        allowNull: true,
      },
      user_id: {
        type: Sequelize.UUID,
        allowNull: true,
      },
      memo: {
        type: Sequelize.TEXT,
        allowNull: true,
      },
      amount: {
        type: Sequelize.FLOAT,
        defaultValue: 0,
      },
      expiration_time: {
        type: Sequelize.BIGINT,
        allowNull: false,
      },
      is_used: {
        type: Sequelize.BOOLEAN,
        defaultValue: false,
      },
      is_expired: {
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
    await queryInterface.dropTable('dynamic_virtual_accounts', {});
  },
};
