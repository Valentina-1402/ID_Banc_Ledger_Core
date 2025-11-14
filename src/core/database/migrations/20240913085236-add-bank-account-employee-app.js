/* eslint-disable no-undef */
/* eslint-disable @typescript-eslint/no-unused-vars */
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
    await queryInterface.addColumn('employee_app_employees', 'bank_name', {
      type: Sequelize.STRING,
      allowNull: true,
    });

    await queryInterface.addColumn('employee_app_employees', 'account_number', {
      type: Sequelize.STRING,
      allowNull: true,
    });

    await queryInterface.addColumn('employee_app_employees', 'account_name', {
      type: Sequelize.STRING,
      allowNull: true,
    });

    await queryInterface.addColumn('employee_app_employees', 'bank_code', {
      type: Sequelize.STRING,
      allowNull: true,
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
