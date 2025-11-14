'use strict';

// eslint-disable-next-line @typescript-eslint/no-var-requires
const baseModel = require('../base-model/base-model.migration');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('pos_vendor_settlement_approvals', {
      ...baseModel(Sequelize),
      is_completed: {
        type: Sequelize.BOOLEAN,
        defaultValue: false,
        allowNull: false,
      },
      settlement_group_id: {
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
      vendor_id: {
        type: Sequelize.UUID,
        allowNull: false,
      },
      meta_info: {
        type: Sequelize.JSONB,
        allowNull: true,
      },
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('pos_vendor_settlement_approvals', {});
  },
};
