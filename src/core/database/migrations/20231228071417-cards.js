'use strict';
// eslint-disable-next-line @typescript-eslint/no-var-requires
const baseModel = require('../base-model/base-model.migration');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('cards', {
      ...baseModel(Sequelize),
      user_id: {
        type: Sequelize.UUID,
        allowNull: false,
      },
      organization_id: {
        type: Sequelize.UUID,
        allowNull: false,
      },
      wallet_id: {
        type: Sequelize.UUID,
        allowNull: false,
      },
      expiry_month: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      expiry_year: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      pan: {
        type: Sequelize.STRING,
        allowNull: false,
        unique: true,
      },
      serial_number: {
        type: Sequelize.STRING,
        allowNull: false,
        unique: true,
      },
      issuer: {
        type: Sequelize.ENUM([
          'polaris_bank',
          'access_bank',
          'little_card',
          'revstack_card',
        ]),
        allowNull: false,
      },
      provider: {
        type: Sequelize.ENUM(['readycash', 'little_card']),
        allowNull: false,
      },
      spend_channels: {
        type: Sequelize.ENUM([
          'pos',
          'atm',
          'web',
          'mobile',
          'virtual',
          'virtual_pos',
          'schoolable_pos',
        ]),
        allowNull: false,
      },
      type: {
        type: Sequelize.ENUM(['virtual', 'physical', 'cash_card']),
        allowNull: false,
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
      scheme: {
        type: Sequelize.ENUM([
          'visa',
          'verve',
          'mastercard',
          'little_card',
          'cash_card',
        ]),
        allowNull: false,
      },
      app_id: {
        type: Sequelize.UUID,
        allowNull: true,
      },
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('cards', {});
  },
};
