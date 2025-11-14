'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    /**
     * Add altering commands here.
     *
     * Example:
     * await queryInterface.createTable('users', { id: Sequelize.INTEGER });
     */
    await queryInterface.addColumn('schoolable_pay_products_discount', 'variant_id', {
      type: Sequelize.UUID,
      allowNull: true,
    });

    await queryInterface.addColumn('invoice_items', 'variant_id', {
      type: Sequelize.UUID,
      allowNull: true,
    });

    await queryInterface.addColumn('invoice_items', 'variant_snapshot', {
      type: Sequelize.JSONB,
      allowNull: true,
    });

    await queryInterface.changeColumn('invoice_items', 'product_snapshot', {
      type: Sequelize.JSONB,
      allowNull: false,
    });
  },

  async down (queryInterface, Sequelize) {
    /**
     * Add reverting commands here.
     *
     * Example:
     * await queryInterface.dropTable('users');
     */
  }
};
