'use strict';

// eslint-disable-next-line @typescript-eslint/no-var-requires
const baseModel = require('../base-model/base-model.migration');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('webhooks', {
      ...baseModel(Sequelize),
      webhook_name: {
        type: Sequelize.TEXT,
        allowNull: false,
      },
      app_id: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      svix_uuid: {
        type: Sequelize.TEXT,
        allowNull: true,
      },
      svix_app_id: {
        type: Sequelize.TEXT,
        allowNull: true,
      },
      organization_id: {
        type: Sequelize.UUID,
        allowNull: true,
      },
      callback_url: {
        type: Sequelize.TEXT,
        allowNull: false,
      },
      secret_key: {
        type: Sequelize.TEXT,
        allowNull: true,
      },
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('webhooks', {});
  },
};
