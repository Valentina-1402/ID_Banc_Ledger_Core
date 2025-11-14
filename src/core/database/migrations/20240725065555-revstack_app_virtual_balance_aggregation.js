/* eslint-disable @typescript-eslint/no-var-requires */
'use strict';

/** @type {import('sequelize-cli').Migration} */

const baseModel = require('../base-model/base-model.migration');
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable(
      'revstack_app_virtual_balance_aggregation',
      {
        ...baseModel(Sequelize),
        amount: {
          type: Sequelize.STRING,
          allowNull: false,
        },
        serial_number: {
          type: Sequelize.STRING,
          allowNull: true,
        },
        organization_id: {
          type: Sequelize.UUID,
          allowNull: true,
        },
        owner_id: {
          type: Sequelize.UUID,
          allowNull: false,
        },
      },
    );
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable(
      'revstack_app_virtual_balance_aggregation',
      {},
    );
  },
};
