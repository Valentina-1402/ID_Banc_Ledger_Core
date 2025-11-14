/* eslint-disable @typescript-eslint/no-var-requires */
'use strict';

const { Tables } = require('../../constants/tables');
const baseModel = require('../base-model/base-model.migration');

/** @type {import('sequelize-cli').Migration} */

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable(Tables.FAMILY_USER_TYPES, {
      ...baseModel(Sequelize),
      type_name: {
        type: Sequelize.TEXT,
        allowNull: false,
      },

      start_age: {
        type: Sequelize.INTEGER,
        allowNull: false,
        defaultValue: 1,
      },

      end_age: {
        type: Sequelize.INTEGER,
        allowNull: false,
        defaultValue: 5,
      },

      is_active: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: true,
      },
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable(Tables.FAMILY_USER_TYPES);
  },
};
