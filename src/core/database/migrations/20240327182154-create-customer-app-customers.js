'use strict';

// eslint-disable-next-line @typescript-eslint/no-var-requires
const baseModel = require('../base-model/base-model.migration');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('customer_app_customers', {
      ...baseModel(Sequelize),
      customer_id: {
        type: Sequelize.UUID,
        allowNull: false,
      },
      card_id: {
        type: Sequelize.UUID,
        allowNull: false,
      },
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('customer_app_customers');
  },
};
