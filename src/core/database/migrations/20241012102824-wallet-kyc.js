/* eslint-disable no-undef */
/* eslint-disable @typescript-eslint/no-require-imports */
'use strict';

// eslint-disable-next-line @typescript-eslint/no-var-requires
const baseModel = require('../base-model/base-model.migration');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('wallet_kyc', {
      ...baseModel(Sequelize),
      user_id: {
        type: Sequelize.UUID,
        allowNull: true,
      },
      organization_id: {
        type: Sequelize.UUID,
        allowNull: true,
      },
      type: {
        type: Sequelize.ENUM('user', 'organization', 'generic'),
        allowNull: false,
      },
      first_name: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      last_name: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      kyc_level: {
        type: Sequelize.ENUM('tier_1', 'tier_2', 'tier_3', 'tier_infinite'),
        allowNull: false,
      },
      bvn: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      nin: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      dob: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      driver_license: {
        type: Sequelize.JSONB,
        allowNull: true,
      },
      voter_card: {
        type: Sequelize.JSONB,
        allowNull: true,
      },
      international_passport: {
        type: Sequelize.JSONB,
        allowNull: true,
      },
      address: {
        type: Sequelize.JSONB,
        allowNull: true,
      },
      status: {
        type: Sequelize.ENUM('pending', 'approved', 'unapproved'),
        allowNull: false,
      }
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('wallet_kyc', {});
  },
};
