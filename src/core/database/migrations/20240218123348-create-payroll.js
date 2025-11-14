'use strict';

// eslint-disable-next-line @typescript-eslint/no-var-requires
const baseModel = require('../base-model/base-model.migration');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('payrolls', {
      ...baseModel(Sequelize),
      executed: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },
      payroll_year: {
        type: Sequelize.INTEGER,
        allowNull: false,
      },
      payroll_month: {
        type: Sequelize.INTEGER,
        allowNull: false,
      },
      payroll_registry_id: {
        type: Sequelize.UUID,
        allowNull: false,
      },
      employee_count: {
        type: Sequelize.INTEGER,
        allowNull: false,
        defaultValue: 0,
      },
      total_gross_salary: {
        type: Sequelize.FLOAT,
        allowNull: false,
        defaultValue: 0,
      },
      total_net_salary: {
        type: Sequelize.FLOAT,
        allowNull: false,
        defaultValue: 0,
      },
      tax_paid: {
        type: Sequelize.BOOLEAN,
        defaultValue: false,
      },
      health_insurance_paid: {
        type: Sequelize.BOOLEAN,
        defaultValue: false,
      },
      pension_paid: {
        type: Sequelize.BOOLEAN,
        defaultValue: false,
      },
      status: {
        type: Sequelize.ENUM,
        values: ['draft', 'submitted', 'approved'],
        allowNull: false,
        defaultValue: 'draft',
      },
      executed_at: {
        type: Sequelize.BIGINT,
        allowNull: true,
      },
      snapshot: {
        type: Sequelize.JSONB,
        allowNull: true,
      },
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('payrolls', {});
  },
};
