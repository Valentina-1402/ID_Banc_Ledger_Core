'use strict';
/* eslint-disable @typescript-eslint/no-var-requires */

const { v4: uuidv4 } = require('uuid');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface) {
    const sessionsForNext50Years = [];
    for (let start = 1; start <= 50; start++) {
      const startYear = 2020 + start;
      const endYear = startYear + 1;
      sessionsForNext50Years.push({
        id: uuidv4(),
        session_name: `${startYear}/${endYear}`,
        school_id: null,
        session_alias: '',
      });
    }
    await queryInterface.bulkInsert(
      'schoolable_pay_sessions',
      sessionsForNext50Years,
    );
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('schoolable_pay_sessions', null, {});
  },
};
