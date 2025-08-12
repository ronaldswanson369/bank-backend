const TransactionModel = (sequelize, Datatypes) => {
  const Transaction = sequelize.define("transaction", {
    id: {
      type: Datatypes.INTEGER,
      allowNull: false,
      primaryKey: true,
      autoIncrement: true,
    },
    referenceId: { type: Datatypes.STRING },
    type: { type: Datatypes.STRING, defaultValue: "debit" },
    amount: { type: Datatypes.INTEGER },
    bankName: { type: Datatypes.STRING },
    accountNumber: { type: Datatypes.STRING(10) },
    accountHolder: { type: Datatypes.STRING },
    accountCountry: { type: Datatypes.STRING },
    routingNumber: { type: Datatypes.INTEGER },
    swiftCode: { type: Datatypes.STRING },
    details: { type: Datatypes.STRING },
    email: { type: Datatypes.STRING, defaultValue: "", allowNull: false },
    status: { type: Datatypes.STRING, defaultValue: "pending" },
    date: { type: Datatypes.DATE, defaultValue: Datatypes.NOW },
    createdAt: { type: Datatypes.DATE, defaultValue: Datatypes.NOW },
  });

  return Transaction;
};

module.exports = TransactionModel;

