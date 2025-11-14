'use strict';

// eslint-disable-next-line @typescript-eslint/no-var-requires
const { Tables } = require('../../constants/tables');
// eslint-disable-next-line @typescript-eslint/no-var-requires
const baseModel = require('../base-model/base-model.migration');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable(Tables.FAMILY_MEMBER, {
      ...baseModel(Sequelize),

      family_id: {
        type: Sequelize.UUID,
        allowNull: false,
      },

      first_name: {
        type: Sequelize.STRING,
        allowNull: false,
      },

      last_name: {
        type: Sequelize.STRING,
        allowNull: false,
      },

      family_user_type: {
        type: Sequelize.JSON,
        allowNull: false,
        defaultValue: {},
      },

      age: {
        type: Sequelize.INTEGER,
        defaultValue: 1,
      },

      family_user_type_id: {
        type: Sequelize.UUID,
        allowNull: false,
      },

      user_id: {
        type: Sequelize.UUID,
        allowNull: true,
      },
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable(Tables.FAMILY_MEMBER);
  },
};
