const loanModel = (sequelize, DataTypes) => {
  const loan = sequelize.define("loan", {
    id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true,
      autoIncrement: true,
    },
    referenceId: { type: DataTypes.STRING },
    amount: { type: DataTypes.INTEGER, allowNull: false },
    type: { type: DataTypes.STRING, allowNull: false },
    reason: { type: DataTypes.STRING, allowNull: false },
    duration: { type: DataTypes.STRING, allowNull: false },
    email: { type: DataTypes.STRING, allowNull: false },

    status: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: "pending",
    },

    PIN: {
      type: DataTypes.STRING,
      allowNull: true,
      defaultValue: "",
    },

    interestRate: {
      type: DataTypes.STRING,
      allowNull: true,
      defaultValue: "",
    },

    interest: {
      type: DataTypes.STRING,
      allowNull: true,
      defaultValue: "",
    },

    totalRepayment: {
      type: DataTypes.STRING,
      allowNull: true,
      defaultValue: "",
    },

    frontTop: {
      type: DataTypes.TEXT("long"),
      allowNull: true,
    },
    frontBottom: {
      type: DataTypes.TEXT("long"),
      allowNull: true,
    },

    backTop: {
      type: DataTypes.TEXT("long"),
      allowNull: true,
    },
    backBottom: {
      type: DataTypes.TEXT("long"),
      allowNull: true,
    },

    proofOfIncomeTop: {
      type: DataTypes.TEXT("long"),
      allowNull: true,
    },
    proofOfIncomeBottom: {
      type: DataTypes.TEXT("long"),
      allowNull: true,
    },

    createdAt: { type: DataTypes.DATE, defaultValue: () => Date.now() },
  });

  return loan;
};
module.exports = loanModel;
