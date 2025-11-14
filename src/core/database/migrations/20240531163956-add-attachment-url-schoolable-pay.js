'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn('wallet_transactions', 'attachment_url', {
      type: Sequelize.TEXT,
      allowNull: true,
    });
    await queryInterface.addColumn(
      'schoolable_pay_staffs',
      'funds_transfer_role',
      {
        type: Sequelize.ENUM,
        values: [
          'approver_funds_transfer_role',
          'initiator_funds_transfer_role',
          'observer_funds_transfer_role',
        ],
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
