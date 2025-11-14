'use strict';

// eslint-disable-next-line @typescript-eslint/no-var-requires
const baseModel = require('../base-model/base-model.migration');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('payroll_registries', {
      ...baseModel(Sequelize),
      organization_wallet_id: {
        type: Sequelize.UUID,
        allowNull: false,
      },
      organization_tax_wallet_id: {
        type: Sequelize.UUID,
        allowNull: false,
      },
      organization_pension_wallet_id: {
        type: Sequelize.UUID,
        allowNull: false,
      },
      organization_health_insurance_wallet_id: {
        type: Sequelize.UUID,
        allowNull: false,
      },
      organization_id: {
        type: Sequelize.UUID,
        allowNull: false,
      },
      enabled_pension: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },
      enabled_nhis: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },
      enabled_nhf: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },
      enabled_tax: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },
      enabled: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: true,
      },
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('payroll_registries', {});
  },
};
