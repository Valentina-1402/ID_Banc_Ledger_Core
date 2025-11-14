'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn('employee_app_employers', 'wallet_id', {
      type: Sequelize.UUID,
      allowNull: true,
    });
    await queryInterface.addColumn(
      'employee_app_employers',
      'wallet_information',
      {
        type: Sequelize.JSON,
        allowNull: true,
        defaultValue: {},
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
