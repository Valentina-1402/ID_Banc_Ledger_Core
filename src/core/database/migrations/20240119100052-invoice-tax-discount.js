'use strict';

// eslint-disable-next-line @typescript-eslint/no-var-requires
const baseModel = require('../base-model/base-model.migration');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('invoice_tax_discount', {
      ...baseModel(Sequelize),
      type: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      name: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      value: {
        type: Sequelize.FLOAT,
        defaultValue: 0,
        allowNull: false,
      },
      value_type: {
        type: Sequelize.STRING,
        defaultValue: 'percentage',
        allowNull: false,
      },
      owner_id: {
        type: Sequelize.UUID,
      },
      organization_id: {
        type: Sequelize.UUID,
        allowNull: false,
      },
      is_deleted: {
        type: Sequelize.BOOLEAN,
        defaultValue: false,
        allowNull: false,
      },
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('invoice_tax_discount', {});
  },
};
