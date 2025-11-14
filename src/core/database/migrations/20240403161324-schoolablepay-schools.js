'use strict';

// eslint-disable-next-line @typescript-eslint/no-var-requires
const baseModel = require('../base-model/base-model.migration');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('schoolable_pay_schools', {
      ...baseModel(Sequelize),
      school_type: {
        type: Sequelize.STRING,
        allowNull: false,
        values: ['tertiary', 'k-12'],
      },
      school_name: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      school_sub_type: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      web_url: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      owner_id: {
        type: Sequelize.UUID,
        allowNull: false,
      },
      email: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      phone_number: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      address: {
        type: Sequelize.TEXT,
        allowNull: false,
      },
      api_key: {
        type: Sequelize.TEXT,
        allowNull: false,
      },
      wallet_id: {
        type: Sequelize.UUID,
        allowNull: true,
      },
      org_id: {
        type: Sequelize.UUID,
        allowNull: true,
      },
      status: {
        type: Sequelize.STRING,
        values: ['active', 'inactive'],
        allowNull: false,
        defaultValue: 'active',
      },
      is_deleted: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('schoolable_pay_schools', {});
  },
};
