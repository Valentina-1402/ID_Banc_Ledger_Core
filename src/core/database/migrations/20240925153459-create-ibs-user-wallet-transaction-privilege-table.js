'use strict';

// eslint-disable-next-line @typescript-eslint/no-var-requires
const baseModel = require('../base-model/base-model.migration');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('ibs_user_wallet_privileges', {
      ...baseModel(Sequelize),
      ibs_user_id: {
        type: Sequelize.UUID,
        allowNull: false,
      },
      can_initiate_transaction: {
        type: Sequelize.BOOLEAN,
        defaultValue: false,
      },
      can_approve_transaction: {
        type: Sequelize.BOOLEAN,
        defaultValue: false,
      },
      can_cancel_transaction: {
        type: Sequelize.BOOLEAN,
        defaultValue: false,
      },
      status: {
        type: Sequelize.ENUM('active', 'inactive'),
        allowNull: false,
        defaultValue: 'active',
      },
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('ibs_user_wallet_privileges', {});
  },
};
