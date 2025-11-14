'use strict';
// eslint-disable-next-line @typescript-eslint/no-var-requires
const baseModel = require('../base-model/base-model.migration');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    return queryInterface.createTable('users', {
      ...baseModel(Sequelize),
      first_name: {
        type: Sequelize.TEXT,
        validate: {
          is: ['^[a-z]+$', 'i'],
          len: [2, 40],
        },
        allowNull: true,
      },
      middle_name: {
        type: Sequelize.TEXT,
        validate: {
          is: ['^[a-z]+$', 'i'],
          len: [2, 40],
        },
        allowNull: true,
      },
      last_name: {
        type: Sequelize.TEXT,
        validate: {
          is: ['^[a-z]+$', 'i'],
          len: [2, 40],
        },
        allowNull: true,
      },
      email_address: {
        type: Sequelize.STRING,
        unique: true,
        allowNull: true,
        validate: {
          isEmail: true,
        },
      },
      phone_number: {
        unique: true,
        allowNull: true,
        type: Sequelize.STRING,
      },

      is_active: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: true,
      },
      password: {
        allowNull: true,
        type: Sequelize.TEXT,
      },
      type: {
        type: Sequelize.ENUM,
        values: ['user', 'admin', 'super_admin'],
        allowNull: false,
        defaultValue: 'user',
      },
      sex: {
        type: Sequelize.ENUM('male', 'female', 'others'),
        allowNull: true,
      },
      pin: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      user_code: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      qr_code: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      id_status: {
        type: Sequelize.BOOLEAN,
        defaultValue: false,
      },
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('users', {});
  },
};
