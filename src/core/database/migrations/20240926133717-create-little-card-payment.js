/* eslint-disable @typescript-eslint/no-require-imports */
/* eslint-disable no-undef */
'use strict';
// eslint-disable-next-line @typescript-eslint/no-var-requires
const baseModel = require('../base-model/base-model.migration');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('little_card_payments_requests', {
      ...baseModel(Sequelize),
      little_organization_id: {
        type: Sequelize.UUID,
        allowNull: false,
      },
      little_user_id: {
        type: Sequelize.UUID,
        allowNull: false,
      },
      wallet_id: {
        type: Sequelize.UUID,
        allowNull: false,
      },
      tx_id: {
        type: Sequelize.UUID,
        allowNull: true,
      },
      amount: {
        type: Sequelize.FLOAT,
        allowNull: false,
      },
      card_type: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      status: {
        type: Sequelize.STRING,
        allowNull: false,
        enum: ['pending', 'failed', 'paid'],
      },
      child_gender: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      child_passport: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      payment_responsibility: {
        type: Sequelize.STRING,
        allowNull: false,
        enum: ['child', 'school'],
      },
      date_paid: {
        type: Sequelize.DATE,
        allowNull: true,
      },
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('little_card_payments_requests', {});
  },
};
