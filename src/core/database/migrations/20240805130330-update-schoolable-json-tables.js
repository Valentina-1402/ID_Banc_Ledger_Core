'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.changeColumn(
      'schoolable_pay_classroom_discounts',
      'discount_snapshot',
      {
        allowNull: true,
        type: Sequelize.JSONB,
      },
    );

    await queryInterface.changeColumn(
      'schoolable_pay_classroom_students',
      'classroom_snapshot',
      {
        allowNull: true,
        type: Sequelize.JSONB,
      },
    );

    await queryInterface.changeColumn(
      'schoolable_pay_classroom_students',
      'student_snapshot',
      {
        allowNull: true,
        type: Sequelize.JSONB,
      },
    );

    await queryInterface.changeColumn(
      'schoolable_pay_families',
      'wallet_snapshot',
      {
        allowNull: true,
        type: Sequelize.JSONB,
      },
    );

    await queryInterface.changeColumn(
      'schoolable_pay_invoice_edit_requests',
      'payload',
      {
        allowNull: true,
        type: Sequelize.JSONB,
      },
    );

    await queryInterface.changeColumn(
      'schoolable_pay_invoice_items',
      'item_snapshot',
      {
        allowNull: true,
        type: Sequelize.JSONB,
      },
    );

    await queryInterface.changeColumn(
      'schoolable_pay_invoices',
      'transaction_info',
      {
        allowNull: true,
        type: Sequelize.JSONB,
      },
    );

    await queryInterface.changeColumn(
      'schoolable_pay_k12_invoices',
      'transaction_info',
      {
        allowNull: true,
        type: Sequelize.JSONB,
      },
    );

    await queryInterface.changeColumn(
      'schoolable_pay_k12_invoices',
      'session_and_term_info',
      {
        allowNull: true,
        type: Sequelize.JSONB,
      },
    );

    await queryInterface.changeColumn(
      'schoolable_pay_students_groups',
      'group_snapshot',
      {
        allowNull: true,
        type: Sequelize.JSONB,
      },
    );

    await queryInterface.changeColumn(
      'schoolable_pay_students_groups',
      'student_snapshot',
      {
        allowNull: true,
        type: Sequelize.JSONB,
      },
    );

    await queryInterface.changeColumn(
      'schoolable_pay_students',
      'wallet_snapshot',
      {
        allowNull: true,
        type: Sequelize.JSONB,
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
