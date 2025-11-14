'use strict';

// eslint-disable-next-line @typescript-eslint/no-var-requires
const baseModel = require('../base-model/base-model.migration');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('little_app_monthly_statements', {
      ...baseModel(Sequelize),
      family_id: {
        type: Sequelize.UUID,
        allowNull: false,
      },
      parent_id: {
        type: Sequelize.UUID,
        allowNull: false,
      },
      statement_month: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      children: {
        type: Sequelize.JSONB,
        allowNull: true,
      },
      email_sent: {
        type: Sequelize.BOOLEAN,
        defaultValue: false,
      },
      whats_app_sent: {
        type: Sequelize.BOOLEAN,
        defaultValue: false,
      },
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('little_app_monthly_statements', {});
  },
};
