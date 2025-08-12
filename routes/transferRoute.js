const express = require("express");
const { handleTransfer } = require("../controllers/transactionController.js");

const transfer = express.Router();

transfer.post("/transfer", handleTransfer);

module.exports = transfer;
