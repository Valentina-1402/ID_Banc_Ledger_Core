'use strict';

// eslint-disable-next-line @typescript-eslint/no-var-requires
const baseModel = require('../base-model/base-model.migration');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('invoices', {
      ...baseModel(Sequelize),
      invoice_date: {
        type: Sequelize.BIGINT,
        allowNull: false,
      },
      invoice_due_date: {
        type: Sequelize.BIGINT,
        allowNull: false,
      },
      invoice_subject: {
        type: Sequelize.TEXT,
        allowNull: false,
      },
      invoice_link: {
        type: Sequelize.TEXT,
        allowNull: true,
      },
      invoice_number: {
        type: Sequelize.TEXT,
        allowNull: false,
      },
      status: {
        type: Sequelize.STRING,
        allowNull: false,
        defaultValue: 'draft',
      },
      app_id: {
        type: Sequelize.UUID,
        allowNull: true,
      },
      owner_id: {
        type: Sequelize.UUID,
        allowNull: false,
      },
      organization_id: {
        type: Sequelize.UUID,
        allowNull: false,
      },
      invoice_term: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      invoice_type: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      overall_tax: {
        type: Sequelize.JSON,
        allowNull: true,
        defaultValue: {},
      },
      overall_discount: {
        type: Sequelize.JSON,
        allowNull: true,
        defaultValue: {},
      },
      is_deleted: {
        type: Sequelize.BOOLEAN,
        defaultValue: false,
        allowNull: false,
      },
      is_issued: {
        type: Sequelize.BOOLEAN,
        defaultValue: false,
        allowNull: false,
      },
      issue_to_id: {
        type: Sequelize.UUID,
        allowNull: true,
      },
      issue_to_info: {
        type: Sequelize.JSON,
        allowNull: true,
        defaultValue: {},
      },
      profile_name: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      never_expires: {
        type: Sequelize.BOOLEAN,
        defaultValue: false,
        allowNull: true,
      },
      recurring_starts_on_date: {
        type: Sequelize.BIGINT,
        defaultValue: 0,
      },
      recurring_end_on_date: {
        type: Sequelize.BIGINT,
        defaultValue: 0,
      },
      repeat_every: {
        type: Sequelize.INTEGER,
        defaultValue: 0,
        allowNull: true,
      },
      repeat_period: {
        type: Sequelize.STRING,
        allowNull: true,
      },
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('invoices', {});
  },
};
