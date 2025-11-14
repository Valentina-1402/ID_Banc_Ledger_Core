/* eslint-disable @typescript-eslint/no-require-imports */
/* eslint-disable no-undef */
'use strict';

// eslint-disable-next-line @typescript-eslint/no-var-requires
const baseModel = require('../base-model/base-model.migration');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('little_app_users', {
      ...baseModel(Sequelize),
      user_id: {
        type: Sequelize.UUID,
        allowNull: false,
      },
      family_id: {
        type: Sequelize.UUID,
        allowNull: true,
      },
      little_organization_id: {
        type: Sequelize.UUID,
        allowNull: true,
      },
      user_role: {
        type: Sequelize.ENUM,
        values: ['parent', 'child'],
        allowNull: false,
      },

      status: {
        type: Sequelize.ENUM,
        values: ['active', 'graduated'],
        allowNull: false,
      },
      organization_id: {
        type: Sequelize.STRING,
        allowNull: true,
      },
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('little_app_users', {});
  },
};
