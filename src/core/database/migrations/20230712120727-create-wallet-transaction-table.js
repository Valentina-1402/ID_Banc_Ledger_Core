'use strict';
// eslint-disable-next-line @typescript-eslint/no-var-requires
const baseModel = require('../base-model/base-model.migration');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    return queryInterface.createTable('wallet_transactions', {
      ...baseModel(Sequelize),
      customer_name: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      type: {
        type: Sequelize.ENUM,
        values: ['external', 'internal'],
        allowNull: false,
      },
      status: {
        type: Sequelize.ENUM,
        values: ['pending', 'successful', 'failed'],
        allowNull: false,
      },
      payment_method: {
        type: Sequelize.ENUM,
        values: ['pos', 'bank_transfer', 'card'],
        allowNull: false,
      },
      amount: {
        type: Sequelize.FLOAT,
        allowNull: false,
      },
      memo: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      from_account_number: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      to_account_number: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      organization_id: {
        type: Sequelize.UUID,
        allowNull: true,
      },
      owner_id: {
        allowNull: true,
        type: Sequelize.STRING,
      },
      external_ref: {
        allowNull: true,
        type: Sequelize.STRING,
      },
      short_tx_ref: {
        type: Sequelize.STRING,
        allowNull: true,
        unique: true,
      },
      client_ref: {
        type: Sequelize.STRING,
        allowNull: true,
        unique: true,
      },
      charge_tx_id: {
        type: Sequelize.STRING,
        allowNull: true,
        unique: true,
      },
    });
  },

  async down(queryInterface, Sequelize) {
    return queryInterface.dropTable('wallet_transactions', {});
  },
};
