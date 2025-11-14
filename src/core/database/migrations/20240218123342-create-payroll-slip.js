'use strict';

// eslint-disable-next-line @typescript-eslint/no-var-requires
const baseModel = require('../base-model/base-model.migration');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('payroll_slips', {
      ...baseModel(Sequelize),
      pay_breakdowns: {
        type: Sequelize.JSON,
        allowNull: false,
      },
      payroll_id: {
        type: Sequelize.UUID,
        allowNull: false,
      },
      payroll_beneficiary_id: {
        type: Sequelize.UUID,
        allowNull: false,
      },
      gross_pay: {
        type: Sequelize.FLOAT,
        allowNull: false,
        defaultValue: 0,
      },
      net_pay: {
        type: Sequelize.FLOAT,
        allowNull: false,
        defaultValue: 0,
      },
      internal_disbursement: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },
      external_disbursement: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },
      internal_disbursement_transaction_id: {
        type: Sequelize.UUID,
        allowNull: true,
      },
      external_disbursement_transaction_id: {
        type: Sequelize.UUID,
        allowNull: true,
      },
      should_be_paid: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: true,
      },
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('payroll_slips', {});
  },
};
