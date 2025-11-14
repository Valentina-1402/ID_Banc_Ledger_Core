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
    await queryInterface.changeColumn('revstack_organizations', 'branches', {
      type: Sequelize.ARRAY(Sequelize.JSONB),
      allowNull: true,
    });
    await queryInterface.changeColumn('revstack_organizations', 'documents', {
      type: Sequelize.JSONB,
      allowNull: true,
    });
    await queryInterface.changeColumn('revstack_organizations', 'principal_shareholder', {
      type: Sequelize.JSONB,
      allowNull: true,
    });
    await queryInterface.changeColumn('revstack_organizations', 'directors', {
      type: Sequelize.ARRAY(Sequelize.JSONB),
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
