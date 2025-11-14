/* eslint-disable no-undef */
/* eslint-disable @typescript-eslint/no-require-imports */
'use strict';

// eslint-disable-next-line @typescript-eslint/no-var-requires
const baseModel = require('../base-model/base-model.migration');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('kyc_customer_wallet_profile', {
      ...baseModel(Sequelize),
      user_id: {
        type: Sequelize.UUID,
        allowNull: true,
      },
      organization_id: {
        type: Sequelize.UUID,
        allowNull: true,
      },
      customer_type: {
        type: Sequelize.ENUM('user', 'organization'),
        allowNull: false,
      },
      wallet_id: {
        type: Sequelize.UUID,
        allowNull: false,
      },
      customer_reference: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      first_name: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      last_name: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      profile_level: {
        type: Sequelize.ENUM('TIER 1', 'TIER 2', 'TIER 3'),
        allowNull: false,
      },
      status: {
        type: Sequelize.ENUM('pending', 'approved', 'unapproved'),
        allowNull: false,
      },
      date_completed: {
        type: Sequelize.DATE,
        allowNull: true,
      },
      verification_id: {
        type: Sequelize.STRING,
        allowNull: true,
      },
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('kyc_customer_wallet_profile', {});
  },
};
