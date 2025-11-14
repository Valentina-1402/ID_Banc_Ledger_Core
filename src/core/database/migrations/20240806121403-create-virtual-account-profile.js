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

    return queryInterface.createTable('virtual_account_profiles', {
      ...baseModel(Sequelize),
      name: {
        type: Sequelize.STRING,
        allowNull: false,
      },

      settlement_account_number: {
        type: Sequelize.STRING,
        allowNull: false,
      },

      secret_key: {
        type: Sequelize.STRING,
        allowNull: false,
      },

      organization_id: {
        type: Sequelize.UUID,
        allowNull: true,
      },

      user_id: {
        type: Sequelize.UUID,
        allowNull: true,
      },

      dynamic_charge_profile_id: {
        type: Sequelize.UUID,
        allowNull: true,
      },

      static_charge_profile_id: {
        type: Sequelize.UUID,
        allowNull: true,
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
    await queryInterface.dropTable('virtual_account_profiles', {});
  },
};
