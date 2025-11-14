'use strict';

// eslint-disable-next-line @typescript-eslint/no-var-requires
const baseModel = require('../base-model/base-model.migration');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('schoolable_pay_classroom_discounts', {
      ...baseModel(Sequelize),
      classroom_id: {
        type: Sequelize.UUID,
        allowNull: false,
      },
      school_id: {
        type: Sequelize.UUID,
        allowNull: false,
      },
      term_id: {
        type: Sequelize.UUID,
        allowNull: false,
      },
      session_id: {
        type: Sequelize.UUID,
        allowNull: false,
      },
      discount_id: {
        type: Sequelize.UUID,
        allowNull: false,
      },
      discount_snapshot: {
        type: Sequelize.JSON,
        allowNull: false,
      },
      invoice_paid: {
        type: Sequelize.BOOLEAN,
        allowNull: true,
        defaultValue: false,
      },
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('schoolable_pay_classroom_discounts', {});
  },
};
