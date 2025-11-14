'use strict';
// eslint-disable-next-line @typescript-eslint/no-var-requires
const baseModel = require('../base-model/base-model.migration');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    return queryInterface.createTable('wallets', {
      ...baseModel(Sequelize),
      owner_id: {
        type: Sequelize.UUID,
        allowNull: false,
      },

      organization_id: {
        allowNull: true,
        type: Sequelize.STRING,
      },

      account_number: {
        type: Sequelize.STRING,
        unique: true,
        allowNull: false,
      },

      ledger_account_number: {
        type: Sequelize.STRING,
        unique: true,
        allowNull: false,
      },

      pnd_enabled: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },

      status: {
        type: Sequelize.ENUM,
        values: ['active', 'blocked'],
        allowNull: false,
      },

      account_limit: {
        type: Sequelize.INTEGER,
        allowNull: false,
      },

      account_name: {
        allowNull: true,
        type: Sequelize.STRING,
      },

      currency: {
        allowNull: true,
        type: Sequelize.STRING,
      },
      app_id: {
        allowNull: true,
        type: Sequelize.UUID,
      },
      tag: {
        type: Sequelize.STRING,
        allowNull: true,
      },
    });
  },

  async down(queryInterface, Sequelize) {
    return queryInterface.dropTable('wallets', {});
  },
};
