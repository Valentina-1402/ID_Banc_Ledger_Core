'use strict';

// eslint-disable-next-line @typescript-eslint/no-var-requires
const baseModel = require('../base-model/base-model.migration');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('access_locations', {
      ...baseModel(Sequelize),
      name: {
        type: Sequelize.TEXT,
      },
      business_id: {
        type: Sequelize.STRING,
      },
      business_name: {
        type: Sequelize.TEXT,
      },
    });
  },
  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('access_locations');
  },
};
