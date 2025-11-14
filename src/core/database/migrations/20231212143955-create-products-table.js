'use strict';
const productTypes = [
  'unspecified_product_type',
  'selling_product_type',
  'buying_product_type',
];
const inventoryTypes = [
  'unspecified_product_inventory_type',
  'limited_product_inventory_type',
  'unlimited_product_inventory_type',
];
const productStatuses = [
  'unspecified_product_status',
  'active_product_status',
  'inactive_product_status',
];
// eslint-disable-next-line @typescript-eslint/no-var-requires
const baseModel = require('../base-model/base-model.migration');
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('products', {
      ...baseModel(Sequelize),
      organization_id: {
        allowNull: false,
        type: Sequelize.UUID,
      },
      category_id: {
        allowNull: false,
        type: Sequelize.UUID,
      },
      type: {
        allowNull: false,
        type: Sequelize.ENUM,
        values: productTypes,
      },
      inventory_type: {
        allowNull: false,
        type: Sequelize.ENUM,
        values: inventoryTypes,
      },
      name: {
        allowNull: false,
        type: Sequelize.STRING,
      },
      description: {
        type: Sequelize.STRING,
      },
      status: {
        allowNull: false,
        type: Sequelize.ENUM,
        values: productStatuses,
      },
      price: {
        allowNull: false,
        type: Sequelize.STRING,
      },
      available_quantity: {
        allowNull: false,
        type: Sequelize.INTEGER,
      },
      delivered: {
        allowNull: false,
        type: Sequelize.BOOLEAN,
        defaultValue: false,
      },
      is_physical_product: {
        allowNull: false,
        type: Sequelize.BOOLEAN,
        defaultValue: false,
      },
      display_on_shop: {
        allowNull: false,
        type: Sequelize.BOOLEAN,
        defaultValue: false,
      },
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('products', {});
  },
};
