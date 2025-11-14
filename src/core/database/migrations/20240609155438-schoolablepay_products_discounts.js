'use strict';

// eslint-disable-next-line @typescript-eslint/no-var-requires
const baseModel = require('../base-model/base-model.migration');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('schoolable_pay_products_discount', {
      ...baseModel(Sequelize),
      school_id: {
        type: Sequelize.UUID,
        allowNull: false,
      },
      term_id: {
        type: Sequelize.UUID,
        allowNull: false,
      },
      product_id: {
        type: Sequelize.UUID,
        allowNull: true,
      },
      classroom_id: {
        type: Sequelize.UUID,
        allowNull: true,
      },
      group_id: {
        type: Sequelize.UUID,
        allowNull: true,
      },
      discount_id: {
        type: Sequelize.UUID,
        allowNull: true,
      },
      discount_applied: {
        type: Sequelize.BOOLEAN,
        defaultValue: false,
        allowNull: true,
      },
      type: {
        type: Sequelize.ENUM,
        values: ['group', 'classroom'],
        allowNull: false,
      },
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('schoolable_pay_products_discount', {});
  },
};
