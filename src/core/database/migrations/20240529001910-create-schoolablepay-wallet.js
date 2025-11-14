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

    return queryInterface.createTable('schoolable_pay_wallets', {
      ...baseModel(Sequelize),
      type: {
        type: Sequelize.ENUM,
        values: [
          'business_wallet',
          'payroll_wallet',
          'family_tuition_collection_wallet',
          'student_tuition_collection_wallet',
          'payroll_tax_wallet',
          'payroll_pension_wallet',
          'payroll_health_insurance_wallet',
          'payroll_revenue_wallet',
        ],
        allowNull: false,
      },

      wallet_id: {
        type: Sequelize.UUID,
        allowNull: false,
      },

      base_wallet_id: {
        type: Sequelize.UUID,
        allowNull: true,
      },

      owner_id: {
        type: Sequelize.UUID,
        allowNull: false,
        comment: 'Owner could be any ID depending on the type',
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
    await queryInterface.dropTable('schoolable_pay_wallets', {});
  },
};
