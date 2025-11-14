'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn(
      'virtual_account_profiles',
      'settlement_setting',
      {
        type: Sequelize.JSONB,
        allowNull: false,
        defaultValue: {},
      },
    );

    await queryInterface.sequelize.query(
      "ALTER TYPE enum_ipos_terminals_settlement_frequency ADD VALUE 'three_hourly'",
    );
    await queryInterface.sequelize.query(
      "ALTER TYPE enum_ipos_terminals_settlement_frequency ADD VALUE 'one_hourly'",
    );
    await queryInterface.sequelize.query(
      "ALTER TYPE enum_ipos_terminals_settlement_frequency ADD VALUE 'every_ten_minutes'",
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
