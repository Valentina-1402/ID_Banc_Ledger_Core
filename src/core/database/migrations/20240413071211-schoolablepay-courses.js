'use strict';

// eslint-disable-next-line @typescript-eslint/no-var-requires
const baseModel = require('../base-model/base-model.migration');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('schoolable_pay_courses', {
      ...baseModel(Sequelize),
      course_name: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      course_code: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      course_description: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      school_id: {
        type: Sequelize.UUID,
        allowNull: false,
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
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('schoolable_pay_courses', {});
  },
};
