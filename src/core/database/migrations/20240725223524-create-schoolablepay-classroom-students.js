'use strict';

// eslint-disable-next-line @typescript-eslint/no-var-requires
const baseModel = require('../base-model/base-model.migration');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('schoolable_pay_classroom_students', {
      ...baseModel(Sequelize),
      classroom_id: {
        type: Sequelize.UUID,
        allowNull: false,
      },
      student_id: {
        type: Sequelize.UUID,
        allowNull: false,
      },
      school_id: {
        type: Sequelize.UUID,
        allowNull: false,
      },
      classroom_snapshot: {
        type: Sequelize.JSON,
        allowNull: false,
      },
      student_snapshot: {
        type: Sequelize.JSON,
        allowNull: false,
      },
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('schoolable_pay_classroom_students', {});
  },
};
