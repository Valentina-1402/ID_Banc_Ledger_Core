'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    /**
     * Add altering commands here.
     *
     * Example:
     * await queryInterface.createTable('users', { id: Sequelize.INTEGER });
     */

    await queryInterface.addColumn(
      'customer_app_wallets',
      'revstack_wallet_id',
      {
        type: Sequelize.UUID,
        allowNull: true,
      },
    );
  },
};
