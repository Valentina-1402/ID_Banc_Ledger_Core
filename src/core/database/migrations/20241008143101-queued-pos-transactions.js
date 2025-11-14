'use strict';

// eslint-disable-next-line @typescript-eslint/no-var-requires
const baseModel = require('../base-model/base-model.migration');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('queued_pos_transactions', {
      ...baseModel(Sequelize),
      short_id: {
        type: Sequelize.STRING,
        allowNull: false,
        unique: true,
      },
      job_tag: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      organization_id: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      organization_name: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      terminal_id: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      card_pan: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      account_number: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      amount: {
        type: Sequelize.FLOAT,
        defaultValue: 0,
      },
      status: {
        type: Sequelize.ENUM('pending', 'failed', 'successful'),
        allowNull: false,
      },
      session_id: {
        type: Sequelize.STRING,
        allowNull: true,
        unique: true,
      },
      memo: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      transaction_type: {
        type: Sequelize.ENUM('little_app_nfc_charge', 'revstack_app_nfc_charge', 'payed_pos_nfc_charge', 'payed_pos_charge_nuban', 'ipos_nfc_charge', 'core_pos_cardless_withdrawal'),
        allowNull: false,
      },
      app_id: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      tx_meta_data: {
        type: Sequelize.JSONB,
        allowNull: false,
      },
      response_payload: {
        type: Sequelize.JSONB,
        allowNull: true,
      }
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('queued_pos_transactions', {});
  },
};
