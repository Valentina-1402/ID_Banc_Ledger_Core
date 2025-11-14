'use strict';

// eslint-disable-next-line @typescript-eslint/no-var-requires
const baseModel = require('../base-model/base-model.migration');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('pos_transactions', {
      ...baseModel(Sequelize),
      settlement_group_id: {
        type: Sequelize.UUID,
        allowNull: false,
      },
      pos_terminal_id: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      pos_profile_id: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      wallet_id: {
        type: Sequelize.UUID,
        allowNull: false,
      },
      amount: {
        type: Sequelize.FLOAT,
        allowNull: false,
      },
      external_ref: {
        type: Sequelize.STRING,
        allowNull: true,
        unique: true,
      },
      callback_id: {
        type: Sequelize.UUID,
        allowNull: true,
      },
      card_pan: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      status: {
        type: Sequelize.ENUM,
        values: ['pending', 'failed', 'successful'],
        allowNull: false,
        defaultValue: 'pending',
      },
      qr_code: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      transaction_verified: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: true,
      },
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('pos_transactions', {});
  },
};
