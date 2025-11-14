'use strict';

// eslint-disable-next-line @typescript-eslint/no-var-requires
const baseModel = require('../base-model/base-model.migration');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    /**
     * Add altering commands here.
     *
     * Example:
     * await queryInterface.createTable('users', { id: Sequelize.INTEGER });
     */

    return queryInterface.createTable('schoolable_pay_payment_beneficiaries', {
      ...baseModel(Sequelize),
      organization_id: {
        type: Sequelize.UUID,
        allowNull: false,
      },

      beneficiary_alias: {
        type: Sequelize.TEXT,
        allowNull: false,
      },

      account_details: {
        type: Sequelize.JSONB,
        allowNull: false,
      },
    });
  },

  async down(queryInterface, Sequelize) {
    /**
     * Add reverting commands here.
     *
     * Example:
     * await queryInterface.dropTable('users');
     */
    await queryInterface.dropTable('schoolable_pay_payment_beneficiaries', {});
  },
};
