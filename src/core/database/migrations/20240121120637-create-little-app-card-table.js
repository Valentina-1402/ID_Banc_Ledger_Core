'use strict';

// eslint-disable-next-line @typescript-eslint/no-var-requires
const baseModel = require('../base-model/base-model.migration');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('little_nfc_cards', {
      ...baseModel(Sequelize),
      little_user_id: {
        type: Sequelize.UUID,
        allowNull: true,
      },
      card_id: {
        type: Sequelize.UUID,
        allowNull: false,
      },
      wallet_id: {
        type: Sequelize.STRING,
        allowNull: true,
      },
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('little_nfc_cards', {});
  },
};
