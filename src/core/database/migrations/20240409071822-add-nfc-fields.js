'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn('nfc_cards', 'scheme', {
      type: Sequelize.STRING,
      allowNull: true,
      defaultValue: 'little_smart',
    });
    await queryInterface.addColumn('nfc_cards', 'issuer', {
      type: Sequelize.STRING,
      allowNull: true,
      defaultValue: 'little',
    });
    await queryInterface.addColumn('nfc_cards', 'type', {
      type: Sequelize.STRING,
      allowNull: true,
      defaultValue: 'physical',
    });
    await queryInterface.addColumn('nfc_cards', 'date_assigned', {
      type: Sequelize.STRING,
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
