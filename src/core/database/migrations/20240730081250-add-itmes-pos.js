'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn('ipos_terminals', 'settlement_frequency', {
      type: Sequelize.ENUM,
      values: ['six_hourly', 'end_of_day'],
      allowNull: true,
    });
    await queryInterface.addColumn('pos_terminals', 'serial_number', {
      type: Sequelize.STRING,
      allowNull: true,
    });
    await queryInterface.sequelize.query(
      "ALTER TYPE enum_wallet_transactions_payment_method ADD VALUE 'qr_code'",
    );
    // await queryInterface.sequelize.query(
    //   "ALTER TYPE enum_ipos_price_profiles_channel ADD VALUE 'qr_code'",
    // );
    // await queryInterface.addColumn(
    //   'ipos_price_profiles',
    //   'charge_profile_type',
    //   {
    //     type: Sequelize.ENUM,
    //     values: ['pos', 'virtual_account'],
    //     allowNull: true,
    //   },
    // );
    // await queryInterface.addColumn(
    //   'ipos_price_profiles',
    //   'virtual_account_number',
    //   {
    //     type: Sequelize.STRING,
    //     allowNull: true,
    //   },
    // );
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
