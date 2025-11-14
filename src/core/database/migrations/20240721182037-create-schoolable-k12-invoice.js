'use strict';

// eslint-disable-next-line @typescript-eslint/no-var-requires
const baseModel = require('../base-model/base-model.migration');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('schoolable_pay_k12_invoices', {
      ...baseModel(Sequelize),
      invoice_id: {
        type: Sequelize.UUID,
        allowNull: false,
      },
      school_id: {
        type: Sequelize.UUID,
        allowNull: false,
      },
      classroom_id: {
        type: Sequelize.UUID,
        allowNull: false,
      },
      session_id: {
        type: Sequelize.UUID,
        allowNull: false,
      },
      term_id: {
        type: Sequelize.UUID,
        allowNull: false,
      },
      session_and_term_info: {
        type: Sequelize.JSON,
        allowNull: true,
      },
      schoolable_pay_id: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      base_amount: {
        type: Sequelize.FLOAT,
        allowNull: true,
        defaultValue: 0,
      },
      transaction_info: {
        type: Sequelize.JSON,
        allowNull: true,
      },
      invoice_status: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      is_achieved: {
        type: Sequelize.BOOLEAN,
        allowNull: true,
        defaultValue: false,
      },
      invoice_paid: {
        type: Sequelize.BOOLEAN,
        allowNull: true,
        defaultValue: false,
      },
      achieved_by: {
        type: Sequelize.UUID,
        allowNull: true,
      },
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('schoolable_pay_k12_invoices', {});
  },
};
