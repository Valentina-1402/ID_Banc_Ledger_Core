'use strict';

// eslint-disable-next-line @typescript-eslint/no-var-requires
const baseModel = require('../base-model/base-model.migration');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('revstack_users', {
      ...baseModel(Sequelize),
      email: {
        type: Sequelize.STRING,
      },
      user_id: {
        type: Sequelize.UUID,
      },
      revstack_organization_id: {
        type: Sequelize.UUID,
      },
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('revstack_users', {});
  },
};
