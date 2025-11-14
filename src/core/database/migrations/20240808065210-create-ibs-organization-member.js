'use strict';

// eslint-disable-next-line @typescript-eslint/no-var-requires
const baseModel = require('../base-model/base-model.migration');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('ibs_organization_members', {
      ...baseModel(Sequelize),
      ibs_organization_id: {
        type: Sequelize.UUID,
        allowNull: true,
      },
      ibs_user_id: {
        type: Sequelize.UUID,
        allowNull: true,
      },
      role: {
        type: Sequelize.ENUM(
          'admin', 'book_keeper', 'custom'
        ),
        allowNull: true,
      },
      status: {
        type: Sequelize.ENUM('active', 'inactive', 'pending', 'invited'),
        allowNull: true,
        defaultValue: 'pending',
      },

      email: {
        type: Sequelize.STRING,
        allowNull: true,
      },

      first_name: {
        type: Sequelize.STRING,
        allowNull: true,
      },

      last_name: {
        type: Sequelize.STRING,
        allowNull: true,
      },
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('ibs_organization_members', {});
  },
};
