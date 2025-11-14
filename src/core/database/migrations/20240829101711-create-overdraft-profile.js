'use strict';

// eslint-disable-next-line @typescript-eslint/no-var-requires
const baseModel = require('../base-model/base-model.migration');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('wallet_overdraft_profiles', {
      ...baseModel(Sequelize),
      name: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      description: {
        type: Sequelize.TEXT,
        allowNull: true,
      },
      moratorium_period: {
        type: Sequelize.FLOAT,
        allowNull: false,
      },
      interest_rate: {
        type: Sequelize.FLOAT,
        allowNull: false,
        defaultValue: 0,
      },
      negative_limit: {
        type: Sequelize.FLOAT,
        allowNull: false,
        defaultValue: 0,
      },
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('wallet_overdraft_profiles', {});
  },
};
