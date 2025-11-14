'use strict';

// eslint-disable-next-line @typescript-eslint/no-var-requires
const baseModel = require('../base-model/base-model.migration');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('invoice_activities', {
      ...baseModel(Sequelize),
      invoice_id: {
        type: Sequelize.UUID,
        allowNull: false,
      },
      activity: {
        type: Sequelize.TEXT,
        allowNull: false,
      },
      user_id: {
        type: Sequelize.UUID,
      },
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('invoice_activities', {});
  },
};
