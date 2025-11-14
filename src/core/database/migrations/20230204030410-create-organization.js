'use strict';

// eslint-disable-next-line @typescript-eslint/no-var-requires
const baseModel = require('../base-model/base-model.migration');

const registrationType = [
  'free_zone',
  'name_registration',
  'incorporated_trustees',
  'government_entity',
  'government_private_entity',
  'cooperative_society',
  'private_incorporated_company',
  'public_incorporated_company',
];
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    return queryInterface.createTable('organizations', {
      ...baseModel(Sequelize),
      name: {
        type: Sequelize.STRING,
        allowNull: false,
        unique: true,
      },
      phone: {
        allowNull: true,
        type: Sequelize.STRING,
      },
      email: {
        allowNull: true,
        type: Sequelize.STRING,
        unique: true,
      },
      is_verified: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: true,
      },
      address: {
        allowNull: true,
        type: Sequelize.STRING,
      },
      city: {
        allowNull: true,
        type: Sequelize.STRING,
      },
      building_number: {
        allowNull: true,
        type: Sequelize.STRING,
      },
      lga: {
        allowNull: true,
        type: Sequelize.STRING,
      },
      state: {
        allowNull: true,
        type: Sequelize.STRING,
      },
      cac_registration_number: {
        allowNull: true,
        type: Sequelize.STRING,
      },
      country: {
        allowNull: true,
        type: Sequelize.STRING,
      },
      owner_id: {
        type: Sequelize.UUID,
        allowNull: false,
      },
      verified_at: {
        type: Sequelize.BIGINT,
        allowNull: true,
      },
      employee_size: {
        allowNull: true,
        type: Sequelize.STRING,
      },
      website: {
        allowNull: true,
        type: Sequelize.STRING,
      },
      verified_by: {
        allowNull: true,
        type: Sequelize.UUID,
      },
      business_code: {
        allowNull: true,
        type: Sequelize.STRING,
      },
      type: {
        type: Sequelize.ENUM(registrationType),
        allowNull: true,
      },
      verification_status: {
        allowNull: false,
        type: Sequelize.ENUM([
          'pending',
          'awaiting',
          'approved',
          'rejected',
          'under review',
        ]),
        defaultValue: 'pending',
      },
      category: {
        allowNull: true,
        type: Sequelize.STRING,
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
    await queryInterface.dropTable('organizations', {});
  },
};
