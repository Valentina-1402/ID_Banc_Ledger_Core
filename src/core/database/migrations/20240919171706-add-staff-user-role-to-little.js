/* eslint-disable no-undef */
/* eslint-disable @typescript-eslint/no-unused-vars */
'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    /**
     * Add altering commands here.
     *
     * Example:
     * await queryInterface.createTable('users', { id: Sequelize.INTEGER });
     */
    await queryInterface.sequelize.query(
      "ALTER TYPE enum_little_app_users_user_role ADD VALUE 'staff'",
    );

    await queryInterface.sequelize.query(
      "ALTER TYPE enum_little_app_wallets_type ADD VALUE 'staff_spend_wallet'",
    );

    await queryInterface.changeColumn('little_app_users', 'family_id', {
      type: Sequelize.UUID,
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
