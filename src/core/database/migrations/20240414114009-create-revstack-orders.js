/* eslint-disable @typescript-eslint/no-var-requires */
'use strict';
const baseModel = require('../base-model/base-model.migration');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('revstack_orders', {
      ...baseModel(Sequelize),
      user_id: {
        type: Sequelize.UUID,
        allowNull: true,
      },
      organization_id: {
        type: Sequelize.UUID,
        allowNull: true,
      },
      order_number: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      customer_id: {
        type: Sequelize.UUID,
        allowNull: true,
      },
      vendor_id: {
        type: Sequelize.UUID,
        allowNull: true,
      },
      invoice_id: {
        type: Sequelize.UUID,
        allowNull: true,
      },
      product_id: {
        type: Sequelize.UUID,
        allowNull: true,
      },
      quantity: {
        type: Sequelize.INTEGER,
        allowNull: true,
      },
      amount: {
        type: Sequelize.BIGINT,
        allowNull: true,
      },
      invoice_item_id: {
        type: Sequelize.UUID,
        allowNull: true,
      },
      delivery_date: {
        type: Sequelize.DATE,
        allowNull: true,
      },
      status: {
        type: Sequelize.ENUM([
          'pending',
          'confirmed',
          'delivered',
          'cancelled',
          'returned',
          'refunded',
        ]),
        allowNull: true,
      },
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('revstack_orders');
  },
};
