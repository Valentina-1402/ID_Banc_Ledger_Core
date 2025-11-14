'use strict';

// eslint-disable-next-line @typescript-eslint/no-var-requires
const baseModel = require('../base-model/base-model.migration');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('schoolable_pay_families', {
      ...baseModel(Sequelize),
      family_id: {
        type: Sequelize.UUID,
        allowNull: false,
      },
      wallet_id: {
        type: Sequelize.UUID,
        allowNull: false,
      },
      school_id: {
        type: Sequelize.UUID,
        allowNull: false,
      },
      organization_id: {
        type: Sequelize.UUID,
        allowNull: false,
      },
      wallet_snapshot: {
        type: Sequelize.JSON,
        allowNull: false,
        defaultValue: {},
      },
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('schoolable_pay_families', {});
  },
};
