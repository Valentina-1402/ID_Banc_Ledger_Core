'use strict';

// eslint-disable-next-line @typescript-eslint/no-var-requires
const baseModel = require('../base-model/base-model.migration');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('ibs_user_devices', {
      ...baseModel(Sequelize),
      ibs_user_id: {
        type: Sequelize.UUID,
        allowNull: true,
      },
      device_id: {
        type: Sequelize.UUID,
        allowNull: false,
      },
      is_verified: {
        type: Sequelize.BOOLEAN,
        defaultValue: false,
      },
      status: {
        type: Sequelize.ENUM('active', 'inactive', 'pending'),
        allowNull: false,
        defaultValue: 'pending',
      },
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('ibs_user_devices', {});
  },
};
