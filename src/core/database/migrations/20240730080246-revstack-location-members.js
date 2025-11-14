'use strict';

// eslint-disable-next-line @typescript-eslint/no-var-requires
const baseModel = require('../base-model/base-model.migration');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('revstack_location_organization_members', {
      ...baseModel(Sequelize),
      location_id: {
        type: Sequelize.UUID,
        allowNull: false,
      },
      organization_member_id: {
        type: Sequelize.UUID,
        allowNull: false,
      },
      organization_id: {
        type: Sequelize.UUID,
        allowNull: false,
      },
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('revstack_location_organization_members');
  },
};
