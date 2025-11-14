'use strict';
// eslint-disable-next-line @typescript-eslint/no-var-requires
const baseModel = require('../base-model/base-model.migration');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('wallet_activities', {
      ...baseModel(Sequelize),
      activity_name: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      description: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      internal_account_id: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      type: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      event_id: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      activity_date: {
        allowNull: false,
        type: Sequelize.BIGINT,
      },
      organization_wallet_summary_id: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      organization_id: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      crdr: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      sender_receiver_info: {
        type: Sequelize.JSONB,
        allowNull: true,
      },
      meta_info: {
        type: Sequelize.JSONB,
        allowNull: true,
      },
      transaction_id: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      amount: {
        type: Sequelize.FLOAT,
        allowNull: true,
      },
      balance: {
        type: Sequelize.FLOAT,
        allowNull: true,
      },
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('wallet_activities', {});
  },
};
