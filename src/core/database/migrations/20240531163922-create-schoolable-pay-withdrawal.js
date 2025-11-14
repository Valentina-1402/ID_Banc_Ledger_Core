/* eslint-disable no-undef */
/* eslint-disable @typescript-eslint/no-require-imports */
'use strict';

// eslint-disable-next-line @typescript-eslint/no-var-requires
const baseModel = require('../base-model/base-model.migration');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('schoolable_pay_withdrawals', {
      ...baseModel(Sequelize),
      amount: {
        type: Sequelize.FLOAT,
        allowNull: false,
        defaultValue: 0,
      },
      wallet_id: {
        type: Sequelize.UUID,
        allowNull: false,
      },
      school_id: {
        type: Sequelize.UUID,
        allowNull: false,
      },
      wallet_tx_id: {
        type: Sequelize.UUID,
        allowNull: true,
      },
      approval_status: {
        type: Sequelize.ENUM,
        values: ['waiting_for_approver', 'rejected', 'approved'],
        allowNull: false,
      },
      attachment_url: {
        type: Sequelize.TEXT,
        allowNull: true,
      },
      initiator: {
        type: Sequelize.UUID,
        allowNull: false,
      },
      approver: {
        type: Sequelize.UUID,
        allowNull: true,
      },
      memo: {
        type: Sequelize.TEXT,
        allowNull: true,
      },
      meta_data: {
        type: Sequelize.JSONB,
        allowNull: true,
        defaultValue: {},
      },
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('schoolable_pay_withdrawals', {});
  },
};
