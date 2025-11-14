'use strict';

// eslint-disable-next-line @typescript-eslint/no-var-requires
const baseModel = require('../base-model/base-model.migration');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('schoolable_pay_students', {
      ...baseModel(Sequelize),
      surname: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      first_name: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      middle_name: {
        type: Sequelize.STRING,
        allowNull: true,
        defaultValue: '',
      },
      email: {
        type: Sequelize.STRING,
        allowNull: true,
        defaultValue: '',
      },
      nin: {
        type: Sequelize.STRING,
        allowNull: true,
        defaultValue: '',
      },
      bvn: {
        type: Sequelize.STRING,
        allowNull: true,
        defaultValue: '',
      },
      gender: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      phone_number: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      address: {
        type: Sequelize.STRING,
        allowNull: true,
        defaultValue: '',
      },
      geno_type: {
        type: Sequelize.STRING,
        allowNull: true,
        defaultValue: '',
      },
      blood_group: {
        type: Sequelize.STRING,
        allowNull: true,
        defaultValue: '',
      },
      dob: {
        type: Sequelize.STRING,
        allowNull: true,
        defaultValue: '',
      },
      school_reg_number: {
        type: Sequelize.STRING,
        allowNull: true,
        defaultValue: '',
      },
      schoolable_reg_number: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      family_id: {
        type: Sequelize.UUID,
        allowNull: true,
      },
      school_id: {
        type: Sequelize.UUID,
        allowNull: false,
      },
      user_id: {
        type: Sequelize.UUID,
        allowNull: false,
      },
      wallet_id: {
        type: Sequelize.UUID,
        allowNull: true,
      },
      wallet_snapshot: {
        type: Sequelize.JSON,
        allowNull: true,
        defaultValue: {},
      },
      is_deleted: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },
      is_archieved: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },
      is_graduated: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('schoolable_pay_students', {});
  },
};
