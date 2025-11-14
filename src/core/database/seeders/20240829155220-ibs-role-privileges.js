'use strict';

// eslint-disable-next-line @typescript-eslint/no-var-requires
const { v4: uuidv4 } = require('uuid');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.bulkInsert('ibs_role_privileges', [
      {
        id: uuidv4(),
        user_role: `admin`,
        privilege_slug: 'payments',
        can_create: true,
        can_read: true,
        can_update: true,
      },

      {
        id: uuidv4(),
        user_role: `admin`,
        privilege_slug: 'members',
        can_create: true,
        can_read: true,
        can_update: true,
      },

      {
        id: uuidv4(),
        user_role: `admin`,
        privilege_slug: 'send_money',
        can_create: true,
        can_read: true,
        can_update: true,
      },

      {
        id: uuidv4(),
        user_role: `admin`,
        privilege_slug: 'access_account',
        can_create: true,
        can_read: true,
        can_update: true,
      },

      {
        id: uuidv4(),
        user_role: `book_keeper`,
        privilege_slug: 'payments',
        can_create: false,
        can_read: true,
        can_update: false,
      },

      {
        id: uuidv4(),
        user_role: `book_keeper`,
        privilege_slug: 'members',
        can_create: false,
        can_read: true,
        can_update: false,
      },

      {
        id: uuidv4(),
        user_role: `book_keeper`,
        privilege_slug: 'send_money',
        can_create: false,
        can_read: true,
        can_update: false,
      },

      {
        id: uuidv4(),
        user_role: `book_keeper`,
        privilege_slug: 'access_account',
        can_create: false,
        can_read: true,
        can_update: false,
      },

      {
        id: uuidv4(),
        user_role: `custom`,
        privilege_slug: 'payments',
        can_create: true,
        can_read: true,
        can_update: true,
      },

      {
        id: uuidv4(),
        user_role: `custom`,
        privilege_slug: 'members',
        can_create: false,
        can_read: false,
        can_update: false,
      },

      {
        id: uuidv4(),
        user_role: `custom`,
        privilege_slug: 'send_money',
        can_create: false,
        can_read: true,
        can_update: false,
      },

      {
        id: uuidv4(),
        user_role: `custom`,
        privilege_slug: 'access_account',
        can_create: true,
        can_read: true,
        can_update: false,
      },

    ]);
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('ibs_role_privileges', null, {});
  },
};
