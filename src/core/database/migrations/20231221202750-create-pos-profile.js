'use strict';

// eslint-disable-next-line @typescript-eslint/no-var-requires
const baseModel = require('../base-model/base-model.migration');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('pos_terminal_profiles', {
      ...baseModel(Sequelize),
      owner_id: {
        type: Sequelize.UUID,
      },
      settlement_account: {
        type: Sequelize.JSONB,
      },
      owner_type: {
        type: Sequelize.ENUM,
        values: ['organization', 'individual'],
        allowNull: false,
      },
      settlement_frequency: {
        type: Sequelize.ENUM,
        values: ['six_hourly', 'end_of_day'],
        allowNull: false,
      },
      app_id: {
        type: Sequelize.STRING,
        allowNull: true,
      },
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('pos_terminal_profiles', {});
  },
};
