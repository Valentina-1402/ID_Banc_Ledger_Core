'use strict';

// eslint-disable-next-line @typescript-eslint/no-var-requires
const baseModel = require('../base-model/base-model.migration');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('ibs_role_privileges', {
      ...baseModel(Sequelize),
      user_role: {
        type: Sequelize.ENUM(
          'admin', 'book_keeper', 'custom'
        ),
        allowNull: false,
      },
      privilege_slug: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      can_create: {
        type: Sequelize.BOOLEAN,
        defaultValue: false,
      },
      can_read: {
        type: Sequelize.BOOLEAN,
        defaultValue: false,
      },
      can_update: {
        type: Sequelize.BOOLEAN,
        defaultValue: false,
      },
      status: {
        type: Sequelize.ENUM('active', 'inactive'),
        allowNull: false,
        defaultValue: 'active',
      },
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('ibs_role_privileges', {});
  },
};
