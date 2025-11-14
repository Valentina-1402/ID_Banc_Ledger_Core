'use strict';

// eslint-disable-next-line @typescript-eslint/no-var-requires
const baseModel = require('../base-model/base-model.migration');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('ibs_pending_transactions', {
      ...baseModel(Sequelize),
      ibs_wallet_id: {
        type: Sequelize.UUID,
        allowNull: false,
      },
      
      initiator_ibs_user_id: {
        type: Sequelize.UUID,
        allowNull: false,
      },
      
      approver_ibs_user_id: {
        type: Sequelize.UUID,
        allowNull: true,
      },
      
      truncator_ibs_user_id: {
        type: Sequelize.UUID,
        allowNull: true,
      },

      from_account_number: {
        type: Sequelize.STRING,
        allowNull: true,
      },

      to_account_number: {
        type: Sequelize.STRING,
        allowNull: false,
      },

      to_account_name: {
        type: Sequelize.STRING,
        allowNull: true,
      },

      bank_name: {
        type: Sequelize.STRING,
        allowNull: true,
      },

      bank_code: {
        type: Sequelize.STRING,
        allowNull: true,
      },

      amount: {
        type: Sequelize.FLOAT,
        allowNull: false,
        defaultValue: 0
      },

      transfer_type: {
        type: Sequelize.ENUM(
          'internal', 'external'
        ),
        allowNull: false,
      },

      status: {
        type: Sequelize.ENUM(
          'pending', 'approved', 'cancelled'
        ),
        allowNull: false,
        defaultValue: 'pending'
      },
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('ibs_pending_transactions', {});
  },
};
