/* eslint-disable no-undef */
/* eslint-disable @typescript-eslint/no-require-imports */
'use strict';

// eslint-disable-next-line @typescript-eslint/no-var-requires
const baseModel = require('../base-model/base-model.migration');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('schoolable_pay_payment_links_orders_transactions', {
      ...baseModel(Sequelize),
      school_id: {
        type: Sequelize.UUID,
        allowNull: false,
      },
      payment_link_id: {
        type: Sequelize.UUID,
        allowNull: false,
      },
      order_id: {
        type: Sequelize.UUID,
        allowNull: false,
      },
      invoice_id: {
        type: Sequelize.UUID,
        allowNull: true,
      },
      amount_paid: {
        type: Sequelize.FLOAT,
        allowNull: false,
      },
      student_id: {
        type: Sequelize.UUID,
        allowNull: true,
      },
      family_id: {
        type: Sequelize.UUID,
        allowNull: true,
      },
      wallet_id: {
        type: Sequelize.UUID,
        allowNull: true,
      },
      transaction_id: {
        type: Sequelize.UUID,
        allowNull: true,
      },
      memo: {
        type: Sequelize.TEXT,
        allowNull: true,
      },
      is_manual: {
        type: Sequelize.BOOLEAN,
        allowNull: true,
        defaultValue: false,
      },
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('schoolable_pay_payment_links_orders_transactions', {});
  },
};
