'use strict';
const inventoryTypes = [
  'unspecified_product_inventory_type',
  'limited_product_inventory_type',
  'unlimited_product_inventory_type',
];
const productVariantStatuses = [
  'unspecified_product_variant_status',
  'active_product_variant_status',
  'inactive_product_variant_status',
];
// eslint-disable-next-line @typescript-eslint/no-var-requires
const baseModel = require('../base-model/base-model.migration');
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('product_variants', {
      ...baseModel(Sequelize),
      product_id: {
        allowNull: false,
        type: Sequelize.UUID,
      },
      name: {
        allowNull: true,
        type: Sequelize.STRING,
      },
      inventory_type: {
        allowNull: false,
        type: Sequelize.ENUM,
        values: inventoryTypes,
      },
      option_values: {
        allowNull: false,
        type: Sequelize.ARRAY(Sequelize.STRING),
      },
      image_url: {
        allowNull: false,
        type: Sequelize.STRING,
      },
      status: {
        allowNull: false,
        type: Sequelize.ENUM,
        values: productVariantStatuses,
      },
      price: {
        allowNull: false,
        type: Sequelize.STRING,
      },
      available_quantity: {
        allowNull: false,
        type: Sequelize.INTEGER,
      },
      maximum_order: {
        allowNull: false,
        type: Sequelize.INTEGER,
      },
      minimum_order: {
        allowNull: false,
        type: Sequelize.INTEGER,
      },
      delivered: {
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
    await queryInterface.dropTable('product_variants', {});
  },
};
