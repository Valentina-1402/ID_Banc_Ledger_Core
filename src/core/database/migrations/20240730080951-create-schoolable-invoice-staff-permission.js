'use strict';

// eslint-disable-next-line @typescript-eslint/no-var-requires
const baseModel = require('../base-model/base-model.migration');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable(
      'schoolable_pay_invoice_staff_permission',
      {
        ...baseModel(Sequelize),
        school_id: {
          type: Sequelize.UUID,
          allowNull: false,
        },
        staff_id: {
          type: Sequelize.UUID,
          allowNull: false,
        },
        can_approve: {
          type: Sequelize.BOOLEAN,
          allowNull: false,
          defaultValue: false,
        },
        can_request_update: {
          type: Sequelize.BOOLEAN,
          allowNull: false,
          defaultValue: false,
        },
        can_update: {
          type: Sequelize.BOOLEAN,
          allowNull: false,
          defaultValue: false,
        },
        can_delete: {
          type: Sequelize.BOOLEAN,
          allowNull: false,
          defaultValue: false,
        },
      },
    );
  },

  async down(queryInterface) {
    await queryInterface.dropTable(
      'schoolable_pay_invoice_staff_permission',
      {},
    );
  },
};
