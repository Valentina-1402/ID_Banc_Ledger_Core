'use strict';

// eslint-disable-next-line @typescript-eslint/no-var-requires
const baseModel = require('../base-model/base-model.migration');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('revstack_wallets', {
      ...baseModel(Sequelize),
      wallet_id: {
        type: Sequelize.STRING,
      },
      revstack_owner_id: {
        type: Sequelize.STRING,
      },
      revstack_organization_id: {
        type: Sequelize.STRING,
      },
      type: {
        type: Sequelize.ENUM,
        values: [
          'organization',
          'customer',
          'vendor',
          'team_member',
          'customer_group',
        ],
        allowNull: false,
      },
      principal_shareholder: {
        type: Sequelize.JSON,
      },
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('revstack_organization', {});
  },
};
