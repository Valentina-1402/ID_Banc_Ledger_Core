'use strict';

// eslint-disable-next-line @typescript-eslint/no-var-requires
const baseModel = require('../base-model/base-model.migration');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('revstack_invoice', {
      ...baseModel(Sequelize),
      revstack_user_id: {
        type: Sequelize.UUID,
        allowNull: true,
      },
      organization_id: {
        type: Sequelize.UUID,
        allowNull: true,
      },
      user_id: {
        type: Sequelize.UUID,
        allowNull: true,
      },
      customer_id: {
        type: Sequelize.UUID,
        allowNull: true,
      },
      vendor_id: {
        type: Sequelize.UUID,
        allowNull: true,
      },
      invoice_id: {
        type: Sequelize.UUID,
        allowNull: true,
      },
      revstack_organization_id: {
        type: Sequelize.UUID,
        allowNull: true,
      },
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('revstack_invoice');
  },
};
