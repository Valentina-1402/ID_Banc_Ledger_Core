'use strict';
// eslint-disable-next-line @typescript-eslint/no-var-requires
const baseModel = require('../base-model/base-model.migration');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('schoolable_pay_invoice_preference', {
      ...baseModel(Sequelize),
      school_id: {
        type: Sequelize.UUID,
        allowNull: false,
      },
      invoice_id: {
        type: Sequelize.UUID,
        allowNull: false,
      },
      invoice_charge: {
        type: Sequelize.ENUM('business', 'customer'),
        allowNull: true,
        defaultValue: 'customer',
      },
      payment_reminder: {
        type: Sequelize.ENUM('once a week', 'once in two weeeks', 'once a month', 'manually'),
        allowNull: true,
        defaultValue: 'once a month',
      },
      notification: {
        type: Sequelize.JSONB,
        defaultValue: {default: ['Invoice Sent', 'Invoice Paid']},
        allowNull: true,
      },
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('schoolable_pay_invoice_preference', {});
  },
};
