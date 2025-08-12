const DepositModel = (sequelize, DataTypes) => {
  const Deposit = sequelize.define("deposit", {
    id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true,
      autoIncrement: true,
    },
    referenceId: { type: DataTypes.STRING },
    amount: { type: DataTypes.INTEGER },
    email: { type: DataTypes.STRING, defaultValue: "", allowNull: false },

    proof: {
      type: DataTypes.TEXT("long"),
      allowNull: true,
    },
    date: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
    createdAt: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
  });

  return Deposit;
};

module.exports = DepositModel;

