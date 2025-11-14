'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn(
      'wallet_transactions',
      'pos_settlement_tag',
      {
        type: Sequelize.STRING,
        allowNull: true,
      },
    );

    await queryInterface.sequelize.query(
      "ALTER TYPE enum_pos_settlements_status ADD VALUE 'processing'",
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
