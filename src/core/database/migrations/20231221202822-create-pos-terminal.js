'use strict';

// eslint-disable-next-line @typescript-eslint/no-var-requires
const baseModel = require('../base-model/base-model.migration');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('pos_terminals', {
      ...baseModel(Sequelize),
      pos_profile_id: {
        type: Sequelize.UUID,
        allowNull: true,
      },
      account_number: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      name: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      terminal_id: {
        type: Sequelize.STRING,
        allowNull: false,
        unique: true,
      },
      terminal_type: {
        type: Sequelize.ENUM,
        values: ['physical', 'virtual'],
        allowNull: false,
      },
      terminal_pin: {
        type: Sequelize.STRING,
        allowNull: true,
      },
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('pos_terminals', {});
  },
};
