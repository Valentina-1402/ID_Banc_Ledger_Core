'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn('revstack_orders', 'order_confirmed_date', {
      type: Sequelize.DATE,
      allowNull: true,
    });
    await queryInterface.addColumn('revstack_orders', 'order_delivered_date', {
      type: Sequelize.DATE,
      allowNull: true,
    });
    await queryInterface.addColumn('revstack_orders', 'order_cancelled_date', {
      type: Sequelize.DATE,
      allowNull: true,
    });
    await queryInterface.addColumn('revstack_orders', 'order_returned_date', {
      type: Sequelize.DATE,
      allowNull: true,
    });
    await queryInterface.addColumn('revstack_orders', 'order_refunded_date', {
      type: Sequelize.DATE,
      allowNull: true,
    });
    await queryInterface.addColumn('revstack_orders', 'order_returned_reason', {
      type: Sequelize.TEXT,
      allowNull: true,
    });
    await queryInterface.addColumn('revstack_orders', 'order_processed_date', {
      type: Sequelize.DATE,
      allowNull: true,
    });
  },

  async down(queryInterface, Sequelize) {
    // await queryInterface.removeColumn('revstack_orders', 'order_confirmed_date');
    // await queryInterface.removeColumn('revstack_orders', 'order_delivered_date');
    // await queryInterface.removeColumn('revstack_orders', 'order_cancelled_date');
    // await queryInterface.removeColumn('revstack_orders', 'order_returned_date');
    // await queryInterface.removeColumn('revstack_orders', 'order_refunded_date');
    // await queryInterface.removeColumn('revstack_orders', 'order_returned_reason');
    // await queryInterface.removeColumn('revstack_orders', 'order_processed_date');
  },
};
