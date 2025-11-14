'use strict';

// eslint-disable-next-line @typescript-eslint/no-var-requires
const baseModel = require('../base-model/base-model.migration');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('little_app_organizations', {
      ...baseModel(Sequelize),
      organization_id: {
        type: Sequelize.UUID,
        allowNull: true,
      },
      type_of_school: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      estimated_population: {
        type: Sequelize.ENUM,
        values: [
          '1 - 200',
          '200 - 500',
          '500 - 750',
          '75 - 1500',
          'above 1500',
        ],
        defaultValue: '1 - 200',
        allowNull: false,
      },
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('little_app_organizations', {});
  },
};
