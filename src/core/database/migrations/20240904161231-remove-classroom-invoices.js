/* eslint-disable no-undef */
/* eslint-disable @typescript-eslint/no-unused-vars */
'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.dropTable('schoolable_pay_classroom_invoices', {});
    await queryInterface.changeColumn('schoolable_pay_k12_invoices', 'student_id', {
      type: Sequelize.UUID,
      allowNull: false,
    });

    await queryInterface.removeColumn('schoolable_pay_k12_invoices', 'invoice_type');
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
