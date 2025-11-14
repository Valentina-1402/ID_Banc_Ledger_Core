'use strict';

// eslint-disable-next-line @typescript-eslint/no-var-requires
const baseModel = require('../base-model/base-model.migration');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('revstack_organization_members', {
      ...baseModel(Sequelize),
      revstack_organization_id: {
        type: Sequelize.UUID,
        allowNull: true,
      },
      team_id: {
        type: Sequelize.UUID,
        allowNull: true,
      },
      revstack_user_id: {
        type: Sequelize.UUID,
        allowNull: true,
      },
      role: {
        type: Sequelize.ENUM(
          'project manager',
          'developer',
          'admin',
          'owner',
          'member',
          'guest',
          'human resources',
          'sales',
          'marketer',
          'accountant',
          'product designer',
          'technical lead',
        ),
        allowNull: true,
      },
      status: {
        type: Sequelize.ENUM('active', 'inactive', 'pending'),
        allowNull: true,
        defaultValue: 'pending',
      },
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('revstack_organization_members');
  },
};
