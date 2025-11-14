'use strict';
const tiers = ['1', '2', '3'];
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.sequelize.query(
      "ALTER TYPE enum_customer_upgrades_tier ADD VALUE '1'",
    );
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.sequelize.query(
      "ALTER TYPE enum_customer_upgrades_tier DROP VALUE '1'",
    );
  },
};
