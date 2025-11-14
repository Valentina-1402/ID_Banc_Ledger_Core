'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.addColumn('schoolable_pay_staffs', 'dob', {
      allowNull: true,
      type: Sequelize.STRING,
    });

    await queryInterface.addColumn('schoolable_pay_staffs', 'nin', {
      allowNull: true,
      type: Sequelize.STRING,
    });

    await queryInterface.addColumn('schoolable_pay_staffs', 'address', {
      allowNull: true,
      type: Sequelize.STRING,
    });

    await queryInterface.changeColumn('schoolable_pay_staffs', 'phone_number', {
      allowNull: true,
      type: Sequelize.STRING,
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
