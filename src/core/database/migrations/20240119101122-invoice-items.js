'use strict';

// eslint-disable-next-line @typescript-eslint/no-var-requires
const baseModel = require('../base-model/base-model.migration');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('invoice_items', {
      ...baseModel(Sequelize),
      invoice_id: {
        type: Sequelize.UUID,
        allowNull: false,
      },
      discount: {
        type: Sequelize.JSON,
        allowNull: true,
        defaultValue: {},
      },
      tax: {
        type: Sequelize.JSON,
        allowNull: true,
        defaultValue: {},
      },
      product_id: {
        type: Sequelize.UUID,
        allowNull: false,
      },
      product_snapshot: {
        type: Sequelize.JSON,
        allowNull: false,
        defaultValue: {},
      },
      item_details: {
        type: Sequelize.TEXT,
        allowNull: false,
      },
      quantity: {
        type: Sequelize.INTEGER,
        defaultValue: 1,
        allowNull: false,
      },
      item_rate: {
        type: Sequelize.FLOAT,
        defaultValue: 0,
        allowNull: false,
      },
      is_deleted: {
        type: Sequelize.BOOLEAN,
        defaultValue: false,
        allowNull: false,
      },
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('invoice_items', {});
  },
};
