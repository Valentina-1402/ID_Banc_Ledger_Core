'use strict';

const { Tables } = require('../../constants/tables');
const baseModel = require('../base-model/base-model.migration');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.createTable(Tables.FAMILY, {
      ...baseModel(Sequelize),

      family_name : {
        type : Sequelize.STRING,
        allowNull : false
      },

      family_description : {
        type : Sequelize.TEXT,
        allowNull : true
      },

      created_by : {
        type : Sequelize.UUID,
        allowNull : true
      },

      unique_id : {
        type : Sequelize.STRING,
        allowNull : true
      }

    });
  },

  async down (queryInterface, Sequelize) {
    /**
     * Add reverting commands here.
     *
     * Example:
     * await queryInterface.dropTable('users');
     */
  }
};
