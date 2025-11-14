'use strict';

// eslint-disable-next-line @typescript-eslint/no-var-requires
const baseModel = require('../base-model/base-model.migration');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('ibs_audits', {
      ...baseModel(Sequelize),
      ibs_organization_id: {
        type: Sequelize.UUID,
        allowNull: false,
      },
      
      ibs_user_id: {
        type: Sequelize.UUID,
        allowNull: false,
      },
      
      action: {
        type: Sequelize.STRING,
        allowNull: false,
      },
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('ibs_audits', {});
  },
};
