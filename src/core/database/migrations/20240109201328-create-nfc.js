'use strict';
// eslint-disable-next-line @typescript-eslint/no-var-requires
const baseModel = require('../base-model/base-model.migration');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('nfc_cards', {
      ...baseModel(Sequelize),
      user_id: {
        type: Sequelize.UUID,
        allowNull: true,
      },
      organization_id: {
        type: Sequelize.UUID,
        allowNull: true,
      },
      wallet_id: {
        type: Sequelize.UUID,
        allowNull: true,
      },
      pan: {
        type: Sequelize.STRING,
        allowNull: false,
        unique: true,
      },
      serial_number: {
        type: Sequelize.STRING,
        allowNull: true,
        unique: true,
      },
      status: {
        type: Sequelize.ENUM([
          'active',
          'inactive',
          'blocked',
          'pending',
          'deactivated',
          'unlinked',
          'unassigned',
          'cancelled',
        ]),
        allowNull: false,
        defaultValue: 'inactive',
      },
      app_id: {
        type: Sequelize.UUID,
        allowNull: true,
      },
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('nfc_cards', {});
  },
};
