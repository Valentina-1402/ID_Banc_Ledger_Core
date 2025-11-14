'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn('pos_terminal_profiles', 'name', {
      type: Sequelize.STRING,
      allowNull: false,
      defaultValue: 'Profile',
    });
    await queryInterface.addColumn('pos_terminal_profiles', 'description', {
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
