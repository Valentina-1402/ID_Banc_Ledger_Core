/* eslint-disable no-undef */
/* eslint-disable @typescript-eslint/no-require-imports */
'use strict';

// eslint-disable-next-line @typescript-eslint/no-var-requires
const baseModel = require('../base-model/base-model.migration');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('schoolable_pay_payment_links_orders', {
      ...baseModel(Sequelize),
      school_id: {
        type: Sequelize.UUID,
        allowNull: false,
      },
      payment_link_id: {
        type: Sequelize.UUID,
        allowNull: false,
      },
      student_id: {
        type: Sequelize.UUID,
        allowNull: false,
      },
      classroom_id: {
        type: Sequelize.UUID,
        allowNull: true,
      },
      session_id: {
        type: Sequelize.UUID,
        allowNull: true,
      },
      term_id: {
        type: Sequelize.UUID,
        allowNull: true,
      },
      invoice_id: {
        type: Sequelize.UUID,
        allowNull: false,
      },
      status: {
        type: Sequelize.STRING,
        allowNull: false,
        defaultValue: 'pending',
      },
      amount: {
        type: Sequelize.FLOAT,
        allowNull: true,
        defaultValue: 0,
      },
      family: {
        type: Sequelize.JSONB,
        allowNull: true,
        defaultValue: {},
      },
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('schoolable_pay_payment_links_orders', {});
  },
};
