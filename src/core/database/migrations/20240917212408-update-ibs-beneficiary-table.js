'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.addColumn('ibs_wallet_beneficiaries', 'bank_name', {
      allowNull: true,
      type: Sequelize.STRING,
    });

    await queryInterface.addColumn('ibs_wallet_beneficiaries', 'bank_code', {
      allowNull: true,
      type: Sequelize.STRING,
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
