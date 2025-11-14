'use strict';

// eslint-disable-next-line @typescript-eslint/no-var-requires
const baseModel = require('../base-model/base-model.migration');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('schoolable_pay_students_groups', {
      ...baseModel(Sequelize),
      group_id: {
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
      group_snapshot: {
        type: Sequelize.JSON,
        allowNull: false,
      },
      student_snapshot: {
        type: Sequelize.JSON,
        allowNull: false,
      },
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('schoolable_pay_students_groups', {});
  },
};
