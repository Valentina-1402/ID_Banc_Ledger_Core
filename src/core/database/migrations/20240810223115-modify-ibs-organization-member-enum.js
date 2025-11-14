'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    // await queryInterface.sequelize.query(
    //   "ALTER TYPE enum_ibs_organization_members_status ADD VALUE 'invited'",
    // );
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.sequelize.query(
      "ALTER TYPE enum_ibs_organization_members_status DROP VALUE 'invited'",
    );
  },
};
