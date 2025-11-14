'use strict';

// eslint-disable-next-line @typescript-eslint/no-var-requires
const baseModel = require('../base-model/base-model.migration');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    // delete enum enum_organization_members_status
    await queryInterface.sequelize.query(
      'DROP TYPE IF EXISTS enum_organization_members_status CASCADE;',
    );
    // create enum enum_organization_members_status
    await queryInterface.sequelize.query(
      "CREATE TYPE enum_organization_members_status AS ENUM ('invited', 'active', 'rejected', 'pending', 'removed', 'inactive');",
    );
    return queryInterface.createTable('organization_members', {
      ...baseModel(Sequelize),
      user_id: {
        type: Sequelize.UUID,
        allowNull: true,
      },

      organization_id: {
        type: Sequelize.UUID,
        allowNull: false,
      },

      role: {
        type: Sequelize.ENUM(
          'owner',
          'admin',
          'customer support',
          'accountant',
          'developer',
          'super admin',
        ),
        allowNull: false,
      },
      status: {
        type: Sequelize.ENUM(
          'invited',
          'active',
          'rejected',
          'pending',
          'removed',
          'inactive',
        ),
        defaultValue: 'pending',
        allowNull: false,
      },
      first_name: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      last_name: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      email: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      app_id: {
        type: Sequelize.UUID,
        allowNull: true,
      },
    });
  },

  async down(queryInterface, Sequelize) {
    /**
     * Add reverting commands here.
     *
     * Example:
     * await queryInterface.dropTable('users');
     */
    await queryInterface.dropTable('organization_members', {});
  },
};
