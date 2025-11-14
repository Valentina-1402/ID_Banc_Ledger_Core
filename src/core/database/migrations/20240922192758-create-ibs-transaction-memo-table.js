'use strict';

// eslint-disable-next-line @typescript-eslint/no-var-requires
const baseModel = require('../base-model/base-model.migration');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('ibs_transaction_memo', {
      ...baseModel(Sequelize),
      transaction_id: {
        type: Sequelize.UUID,
        allowNull: false,
      },
      transaction_memo: {
        type: Sequelize.TEXT,
        allowNull: false,
      },
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('ibs_transaction_memo', {});
  },
};
