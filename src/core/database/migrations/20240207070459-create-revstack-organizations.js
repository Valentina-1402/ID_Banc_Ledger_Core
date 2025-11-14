'use strict';

// eslint-disable-next-line @typescript-eslint/no-var-requires
const baseModel = require('../base-model/base-model.migration');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('revstack_organizations', {
      ...baseModel(Sequelize),
      revstack_user_id: {
        type: Sequelize.UUID,
      },
      organization_id: {
        type: Sequelize.UUID,
      },
      branches: {
        type: Sequelize.ARRAY(Sequelize.JSON),
      },
      documents: {
        type: Sequelize.JSON,
      },
      directors: {
        type: Sequelize.ARRAY(Sequelize.JSON),
      },
      principal_shareholder: {
        type: Sequelize.JSON,
      },
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('revstack_organizations', {});
  },
};
