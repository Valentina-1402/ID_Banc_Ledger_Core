'use strict';
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.sequelize.query(
      "ALTER TYPE enum_wallet_provider_links_provider ADD VALUE 'cone'",
    );

    await queryInterface.sequelize.query(
      "ALTER TYPE enum_wallet_transactions_payment_method ADD VALUE 'wallet_to_wallet'",
    );
  },

  async down(queryInterface, Sequelize) {
    // await queryInterface.sequelize.query(
    //   "ALTER TYPE enum_wallet_provider_links_provider DROP VALUE 'cone'",
    // );
  },
};
