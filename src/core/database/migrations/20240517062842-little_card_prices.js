'use strict';
// eslint-disable-next-line @typescript-eslint/no-var-requires
const baseModel = require('../base-model/base-model.migration');
// eslint-disable-next-line @typescript-eslint/no-var-requires
const { v4: uuidv4 } = require('uuid');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('little_card_prices', {
      ...baseModel(Sequelize),
      name: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      price: {
        type: Sequelize.INTEGER,
        allowNull: false,
      },
      is_deleted: {
        type: Sequelize.BOOLEAN,
        allowNull: true,
        defaultValue: false,
      },
    });

    await queryInterface.bulkInsert('little_card_prices', [
      {
        id: uuidv4(),
        name: 'Replacement',
        price: 1500,
      },
      {
        id: uuidv4(),
        name: 'New Card',
        price: 2000,
      },
      {
        id: uuidv4(),
        name: 'ID Card',
        price: 3500,
      },
    ]);
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('little_card_prices', {});
  },
};
