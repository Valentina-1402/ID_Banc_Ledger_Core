'use strict';

// eslint-disable-next-line @typescript-eslint/no-var-requires
const baseModel = require('../base-model/base-model.migration');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('schoolable_pay_k12_invoice_payments', {
      ...baseModel(Sequelize),
      invoice_id: {
        type: Sequelize.UUID,
        allowNull: false,
      },
      school_id: {
        type: Sequelize.UUID,
        allowNull: false,
      },
      school_invoice_id: {
        type: Sequelize.UUID,
        allowNull: false,
      },
      student_id: {
        type: Sequelize.UUID,
        allowNull: false,
      },
      amount_paid: {
        type: Sequelize.FLOAT,
        allowNull: true,
        defaultValue: 0,
      },
      tx_id: {
        type: Sequelize.UUID,
        allowNull: false,
      },
      tx_ref: {
        type: Sequelize.STRING,
        allowNull: false,
      },
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('schoolable_pay_k12_invoice_payments', {});
  },
};
