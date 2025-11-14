'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    // await queryInterface.addColumn('wallets', 'tag', {
    //   type: Sequelize.STRING,
    //   allowNull: true,
    //   // unique: true,
    // });
    // await queryInterface.addColumn('wallet_transactions', 'short_tx_ref', {
    //   type: Sequelize.STRING,
    //   allowNull: true,
    //   unique: true,
    // });
    // await queryInterface.addColumn('little_app_users', 'organization_id', {
    //   type: Sequelize.STRING,
    //   allowNull: true,
    // });
    // await queryInterface.addColumn('pos_terminal_profiles', 'app_id', {
    //   type: Sequelize.STRING,
    //   allowNull: true,
    // });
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
