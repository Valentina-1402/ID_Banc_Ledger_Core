'use strict';

// eslint-disable-next-line @typescript-eslint/no-var-requires
const baseModel = require('../base-model/base-model.migration');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('pos_terminal_callbacks', {
      ...baseModel(Sequelize),
      payment_processor_name: {
        type: Sequelize.STRING,
      },
      payload: {
        type: Sequelize.JSONB,
      },
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('pos_terminal_callbacks', {});
  },
};
