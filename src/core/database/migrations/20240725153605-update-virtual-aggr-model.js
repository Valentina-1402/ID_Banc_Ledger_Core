'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    /**
     * Add altering commands here.
     *
     * Example:
     * await queryInterface.createTable('users', { id: Sequelize.INTEGER });
     */
    await queryInterface.removeColumn(
      'revstack_app_virtual_balance_aggregation',
      'amount',
    );

    await queryInterface.removeColumn(
      'revstack_app_virtual_balance_aggregation',
      'serial_number',
    );

    await queryInterface.addColumn(
      'revstack_app_virtual_balance_aggregation',
      'amount',
      {
        allowNull: true,
        type: Sequelize.INTEGER,
      },
    );
  },

  async down(queryInterface, Sequelize) {
    /**
     * Add reverting commands here.
     *
     * Example:
     * await queryInterface.dropTable('users');
     */
  },
};
