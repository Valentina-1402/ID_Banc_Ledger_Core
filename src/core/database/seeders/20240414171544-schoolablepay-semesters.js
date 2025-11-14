'use strict';

// eslint-disable-next-line @typescript-eslint/no-var-requires
const { v4: uuidv4 } = require('uuid');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.bulkInsert('schoolable_pay_semesters', [
      {
        id: uuidv4(),
        semester_name: `1st Semester`,
        school_id: null,
        semester_alias: '',
      },

      {
        id: uuidv4(),
        semester_name: `2nd Semester.`,
        school_id: null,
        semester_alias: '',
      },
    ]);
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('schoolable_pay_semesters', null, {});
  },
};
