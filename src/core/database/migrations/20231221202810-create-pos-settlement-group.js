'use strict';

// eslint-disable-next-line @typescript-eslint/no-var-requires
const baseModel = require('../base-model/base-model.migration');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('pos_settlement_groups', {
      ...baseModel(Sequelize),
      is_current: {
        type: Sequelize.BOOLEAN,
        defaultValue: false,
        allowNull: false,
      },
      is_completed: {
        type: Sequelize.BOOLEAN,
        defaultValue: false,
        allowNull: false,
      },
      pos_profile_id: {
        type: Sequelize.UUID,
        allowNull: false,
      },
      is_approved: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: true,
      },
      approved_by: {
        type: Sequelize.UUID,
        allowNull: true,
      },
      settlement_type: {
        type: Sequelize.ENUM,
        values: ['manual', 'automatic'],
        allowNull: false,
        defaultValue: 'automatic',
      },
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('pos_settlement_groups', {});
  },
};
