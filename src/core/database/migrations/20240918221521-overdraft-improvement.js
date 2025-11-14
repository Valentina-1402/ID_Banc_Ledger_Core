'use strict';
/* eslint-disable no-undef */
/* eslint-disable @typescript-eslint/no-unused-vars */
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    /**
     * Add altering commands here.
     *
     * Example:
     * await queryInterface.createTable('users', { id: Sequelize.INTEGER });
     */
    await queryInterface.addColumn('wallet_overdraft_profiles', 'overdraft_pool_wallet_id', {
      type: Sequelize.STRING,
      allowNull: true,
    });
    await queryInterface.addColumn('wallet_overdraft_profiles', 'interest_revenue_wallet_id', {
      type: Sequelize.STRING,
      allowNull: true,
    });
    await queryInterface.addColumn('wallet_overdraft_profiles', 'callback_url', {
      type: Sequelize.STRING,
      allowNull: true,
    });

    await queryInterface.addColumn('wallet_overdraft_transactions', 'wallet_overdraft_profile_id', {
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
