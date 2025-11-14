/* eslint-disable no-undef */
/* eslint-disable @typescript-eslint/no-require-imports */
'use strict';

// eslint-disable-next-line @typescript-eslint/no-var-requires
const baseModel = require('../base-model/base-model.migration');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('schoolable_pay_classroom_invoices', {
      ...baseModel(Sequelize),
      school_id: {
        type: Sequelize.UUID,
        allowNull: false,
      },
      classroom_id: {
        type: Sequelize.UUID,
        allowNull: false,
      },
      student_id: {
        type: Sequelize.UUID,
        allowNull: false,
      },
      classroom_invoice_id: {
        type: Sequelize.UUID,
        allowNull: false,
      },
      student_invoice_id: {
        type: Sequelize.UUID,
        allowNull: false,
      },
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('schoolable_pay_classroom_invoices', {});
  },
};
