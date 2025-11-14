module.exports = function baseModel(Sequelize) {
  return {
    id: {
      primaryKey: true,
      type: Sequelize.UUID,
      defaultValue: Sequelize.UUIDV4,
      unique: true,
    },
    created_at: {
      allowNull: false,
      type: Sequelize.BIGINT,
      defaultValue: new Date().getTime().toString(),
    },
    updated_at: {
      allowNull: true,
      type: Sequelize.BIGINT,
      defaultValue: new Date().getTime().toString(),
    },
    deleted_at: {
      type: Sequelize.DATE,
      allowNull: true,
    },
  };
};
