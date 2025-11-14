'use strict';

// eslint-disable-next-line @typescript-eslint/no-var-requires
const baseModel = require('../base-model/base-model.migration');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('schoolable_pay_invoice_items', {
      ...baseModel(Sequelize),
      invoice_id: {
        type: Sequelize.UUID,
        allowNull: false,
      },
      school_id: {
        type: Sequelize.UUID,
        allowNull: false,
      },
      invoice_item_id: {
        type: Sequelize.UUID,
        allowNull: false,
      },
      product_id: {
        type: Sequelize.UUID,
        allowNull: false,
      },
      item_snapshot: {
        type: Sequelize.JSON,
        allowNull: true,
      },
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('schoolable_pay_invoice_items', {});
  },
};
