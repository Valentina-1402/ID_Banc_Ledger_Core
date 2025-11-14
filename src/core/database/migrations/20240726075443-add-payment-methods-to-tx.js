'use strict';
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.sequelize.query(
      "ALTER TYPE enum_wallet_transactions_payment_method ADD VALUE 'debit_card'",
    );

    await queryInterface.sequelize.query(
      "ALTER TYPE enum_wallet_transactions_payment_method ADD VALUE 'nfc_card'",
    );

    await queryInterface.sequelize.query(
      "ALTER TYPE enum_wallet_transactions_payment_method ADD VALUE 'pos_nuban_inflow'",
    );
  },

  async down(queryInterface, Sequelize) {
    // await queryInterface.sequelize.query(
    //   "ALTER TYPE enum_wallet_provider_links_provider DROP VALUE 'cone'",
    // );
  },
};
