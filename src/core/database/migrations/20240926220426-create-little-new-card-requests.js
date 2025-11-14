/* eslint-disable @typescript-eslint/no-require-imports */
/* eslint-disable no-undef */
'use strict';
// eslint-disable-next-line @typescript-eslint/no-var-requires
const baseModel = require('../base-model/base-model.migration');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('little_app_new_card_requests', {
      ...baseModel(Sequelize),
      school_name: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      child_first_name: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      child_last_name: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      child_passport: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      child_gender: {
        type: Sequelize.ENUM,
        allowNull: true,
        values: ['male', 'female', 'other'],
      },
      child_wallet_id: {
        type: Sequelize.UUID,
        allowNull: false,
      },
      child_user_id: {
        type: Sequelize.UUID,
        allowNull: false,
      },
      onboarding_status: {
        type: Sequelize.ENUM,
        allowNull: true,
        values: ['pending', 'ready_to_onboard', 'ready_to_print', 'printed', 'dispatched', 'delivered'],
      },
      card_type: {
        type: Sequelize.ENUM,
        allowNull: true,
        values: ['id_card', 'nfc_card'],
      },
      payment_status: {
        type: Sequelize.ENUM,
        allowNull: true,
        values: ['paid', 'pending'],
      },
      school_id: {
        type: Sequelize.UUID,
        allowNull: false,
      },
      tx_id: {
        type: Sequelize.UUID,
        allowNull: true,
      },
      little_user_id: {
        type: Sequelize.UUID,
        allowNull: false,
      },
      amount: {
        type: Sequelize.FLOAT,
        allowNull: true,
      },
      parent_email_address: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      parent_phone_number: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      card_pan: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      student_type: {
        type: Sequelize.ENUM,
        allowNull: true,
        values: ['boarder', 'day'],
      },
      class: {
        type: Sequelize.STRING,
        allowNull: true,
      },
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('little_app_new_card_requests', {});
  },
};
