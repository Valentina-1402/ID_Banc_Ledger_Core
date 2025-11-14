'use strict';

// eslint-disable-next-line @typescript-eslint/no-var-requires
const baseModel = require('../base-model/base-model.migration');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('employee_app_employees', {
      ...baseModel(Sequelize),
      app_id: {
        type: Sequelize.UUID,
        allowNull: false,
      },
      user_id: {
        type: Sequelize.UUID,
        allowNull: true,
      },
      wallet_id: {
        type: Sequelize.UUID,
        allowNull: true,
      },
      employer_id: {
        type: Sequelize.UUID,
        allowNull: false,
      },
      activated: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },
      wallet_information: {
        type: Sequelize.JSON,
        allowNull: true,
      },
      email: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      phone_number: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      first_name: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      middle_name: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      last_name: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      bvn: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      gross_salary: {
        type: Sequelize.FLOAT,
        allowNull: false,
      },
      employee_role: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      employment_status: {
        type: Sequelize.STRING,
        values: ['active', 'inactive'],
        allowNull: false,
      },
      activation_status: {
        type: Sequelize.STRING,
        values: ['active', 'inactive'],
        allowNull: false,
        defaultValue: 'inactive',
      },
      is_deleted: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('employee_app_employees', {});
  },
};
