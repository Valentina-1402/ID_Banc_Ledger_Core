'use strict';

// eslint-disable-next-line @typescript-eslint/no-var-requires
const baseModel = require('../base-model/base-model.migration');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('payed_onecollect_terminals', {
      ...baseModel(Sequelize),
      terminal_id: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      serial_number: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      revstack_organization_id: {
        type: Sequelize.UUID,
        allowNull: false,
      },
      organization_id: {
        type: Sequelize.UUID,
        allowNull: false,
      },
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('payed_onecollect_terminals', {});
  },
};
