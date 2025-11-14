'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn(
      'wallet_transactions',
      'callback_meta_data',
      {
        type: Sequelize.JSONB,
        allowNull: true,
      },
    );
    await queryInterface.addColumn('wallet_transactions', 'tx_meta_data', {
      type: Sequelize.JSONB,
      allowNull: true,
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
