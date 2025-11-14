'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn('transaction_charges', 'app_id', {
      type: Sequelize.STRING,
      allowNull: true,
    });
    await queryInterface.addColumn('transaction_charges', 'type', {
      type: Sequelize.ENUM(['flat_charge', 'percentage_charge']),
      allowNull: false,
    });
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
