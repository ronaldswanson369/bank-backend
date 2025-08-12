const db = require("../models");
const crypto = require("crypto");

//Models
const User = db.users;
const Transaction = db.transactions;

const handleTransfer = async (req, res) => {
  try {
    const {
      amount,
      bankName,
      accountNumber,
      accountHolder,
      details,
      identifier,
      code,
      country,
      email,
      type,
      swiftCode,
      routingNumber,
    } = req.body;

    const newTransfer = await Transaction.create({
      referenceId: crypto.randomBytes(10).toString("hex"),
      amount: parseInt(amount),
      bankName: bankName?.toString().toLowerCase(),
      accountNumber: accountNumber,
      accountHolder: accountHolder?.toString().toLowerCase(),
      details: details?.toString().toLowerCase(),
      identifier: identifier?.toString().toLowerCase(),
      code: code?.toString().toLowerCase(),
      accountCountry: country?.toString().toLowerCase(),
      email: email?.toString().toLowerCase(),
      type: type?.toString().toLowerCase(),
      swiftCode: swiftCode ? swiftCode.toString().toLowerCase() : "",
      routingNumber: routingNumber,
    });

    const transactions = await Transaction.findAll({ where: { email: email } });
    const user = await User.findOne({ where: { email: email } });

    if (type === "debit") {
      user.totalBalance = parseInt(user.totalBalance) - parseInt(amount);
      user.save();
    } else {
      user.totalBalance = parseInt(user.totalBalance) + parseInt(amount);
      user.save();
    }

    const allTransactions = transactions.reverse();

    res.status(200).json({
      newTransfer,
      allTransactions,
      user,
    });
  } catch (error) {
    res.status(409).json({ msg: error.message });
    console.log(error);
  }
};

module.exports = {
  handleTransfer,
};
