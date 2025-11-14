'use strict';

// eslint-disable-next-line @typescript-eslint/no-var-requires
const baseModel = require('../base-model/base-model.migration');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('ibs_organizations', {
      ...baseModel(Sequelize),
      organization_id: {
        type: Sequelize.UUID,
        allowNull: false,
      },
      legal_name: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      trading_name: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      company_name: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      company_logo: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      tin: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      company_doing_business_address: {
        type: Sequelize.STRING,
        allowNull: false,
      }
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('ibs_organizations', {});
  },
};
