'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    /**
     * Add altering commands here.
     *
     * Example:
     * await queryInterface.createTable('users', { id: Sequelize.INTEGER });
     */

    await queryInterface.renameColumn(
      'payroll_beneficiaries',
      'payroll_registry_id',
      'payroll_profile_id',
    );

    await queryInterface.renameColumn(
      'payroll_items',
      'payroll_registry_id',
      'payroll_profile_id',
    );
    await queryInterface.changeColumn('payroll_items', 'name', {
      allowNull: false,
      type: Sequelize.STRING,
    });

    await queryInterface.renameColumn(
      'payrolls',
      'payroll_registry_id',
      'payroll_profile_id',
    );

    await queryInterface.renameTable('payroll_registries', 'payroll_profiles');

    await queryInterface.addColumn('payroll_profiles', 'name', {
      type: Sequelize.STRING,
      allowNull: false,
    });

    await queryInterface.addColumn('payroll_profiles', 'description', {
      type: Sequelize.TEXT,
      allowNull: true,
    });

    await queryInterface.addColumn('payroll_profiles', 'app_id', {
      type: Sequelize.STRING,
      allowNull: true,
    });

    await queryInterface.addColumn('payroll_profiles', 'api_key', {
      type: Sequelize.STRING,
      allowNull: true,
    });

    await queryInterface.addColumn('payroll_profiles', 'charge_profile_id', {
      type: Sequelize.STRING,
      allowNull: true,
    });

    await queryInterface.addColumn('ipos_charge_profiles', 'charge_structure', {
      type: Sequelize.JSONB,
      allowNull: true,
    });

    await queryInterface.sequelize.query(
      "ALTER TYPE enum_ipos_charge_profiles_type ADD VALUE 'payroll'",
    );

    await queryInterface.changeColumn('ipos_charge_profiles', 'channels', {
      allowNull: true,
      type: Sequelize.JSONB,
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
