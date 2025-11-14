/* eslint-disable @typescript-eslint/no-var-requires */
'use strict';

const { Tables } = require('../../constants/tables');
const { v4: uuidv4 } = require('uuid');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.bulkInsert(Tables.FAMILY_USER_TYPES, [
      {
        id: uuidv4(),
        type_name: 'Organizer',
        start_age: 18,
        end_age: 150,
      },
      {
        id: uuidv4(),
        type_name: 'Adult',
        start_age: 18,
        end_age: 150,
      },
      {
        id: uuidv4(),
        type_name: 'Minor',
        start_age: 1,
        end_age: 17,
      },
    ]);
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete(Tables.FAMILY_USER_TYPES, null, {});
  },
};
