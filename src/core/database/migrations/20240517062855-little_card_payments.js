/* eslint-disable @typescript-eslint/no-require-imports */
/* eslint-disable no-undef */
'use strict';
// eslint-disable-next-line @typescript-eslint/no-var-requires
const baseModel = require('../base-model/base-model.migration');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('little_card_payments', {
      ...baseModel(Sequelize),
      little_user_id: {
        type: Sequelize.UUID,
        allowNull: false,
      },
      account_number: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      parent_account_number: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      wallet_id: {
        type: Sequelize.UUID,
        allowNull: false,
      },
      internal_account_number: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      card_price_id: {
        type: Sequelize.UUID,
        allowNull: false,
      },
      card_price_snapshot: {
        type: Sequelize.JSON,
        allowNull: true,
        defaultValue: {},
      },
      amount_debitted: {
        type: Sequelize.INTEGER,
        allowNull: false,
      },
      successful: {
        type: Sequelize.BOOLEAN,
        allowNull: true,
        defaultValue: false,
      },
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('little_card_payments', {});
  },
};
