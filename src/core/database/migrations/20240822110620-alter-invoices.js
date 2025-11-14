'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.changeColumn('invoices', 'overall_tax', {
      type: Sequelize.JSONB,
      allowNull: true,
    });

    await queryInterface.changeColumn('invoices', 'overall_discount', {
      type: Sequelize.JSONB,
      allowNull: true,
    });

    await queryInterface.changeColumn('invoices', 'issue_to_info', {
      type: Sequelize.JSONB,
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
