/* eslint-disable @typescript-eslint/no-require-imports */
/* eslint-disable no-undef */
/* eslint-disable @typescript-eslint/no-unused-vars */
'use strict';

// eslint-disable-next-line @typescript-eslint/no-var-requires
const baseModel = require('../base-model/base-model.migration');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.changeColumn('schoolable_pay_k12_invoices', 'student_id', {
      type: Sequelize.UUID,
      allowNull: true,
    });

    await queryInterface.addColumn('schoolable_pay_k12_invoices', 'invoice_type', {
      type: Sequelize.STRING,
      allowNull: true,
      defaultValue: 'single'
    });
  },

  async down(queryInterface) {
    
  },
};
