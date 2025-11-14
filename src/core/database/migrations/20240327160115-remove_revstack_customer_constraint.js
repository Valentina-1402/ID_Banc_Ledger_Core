'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.changeColumn(
      'revstack_customer_cards',
      'customer_id',
      {
        type: Sequelize.UUID,
        allowNull: true,
      },
    );
    await queryInterface.changeColumn('revstack_customer_cards', 'wallet_id', {
      type: Sequelize.UUID,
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
