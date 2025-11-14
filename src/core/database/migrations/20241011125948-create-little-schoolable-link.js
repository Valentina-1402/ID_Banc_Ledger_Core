/* eslint-disable @typescript-eslint/no-require-imports */
/* eslint-disable no-undef */
'use strict';

// eslint-disable-next-line @typescript-eslint/no-var-requires
const baseModel = require('../base-model/base-model.migration');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('little_app_school_bridge', {
      ...baseModel(Sequelize),
      little_organization_id: {
        type: Sequelize.UUID,
        allowNull: false,
      },
      schoolable_organization_id: {
        type: Sequelize.UUID,
        allowNull: false,
      },
      school_id: {
        type: Sequelize.UUID,
        allowNull: false
      },
      owner_id: {
        type: Sequelize.UUID,
        allowNull: false,
      },
      school_type: {
        type: Sequelize.ENUM('K-12', 'TERTIARY'),
        allowNull: false,
      },
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('little_app_school_bridge', {});
  },
};
