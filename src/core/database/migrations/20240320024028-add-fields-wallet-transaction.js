'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    // await queryInterface.addColumn('wallets', 'wallet_meta_data', {
    //   type: Sequelize.JSON,
    //   allowNull: true,
    // });
    await queryInterface.addColumn('wallet_transactions', 'session_id', {
      type: Sequelize.STRING,
      allowNull: true,
      unique: true,
    });
    await queryInterface.addColumn(
      'wallet_transactions',
      'external_account_detail',
      {
        type: Sequelize.JSONB,
        allowNull: true,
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
